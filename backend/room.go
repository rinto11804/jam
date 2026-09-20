package main

import (
	"crypto/rand"
	"errors"
	"log"
	"net/http"
	"sync"

	"github.com/gorilla/websocket"
)

type RoomManager struct {
	rooms map[string]*Room
}

func NewRoomManager() *RoomManager {
	return &RoomManager{
		rooms: make(map[string]*Room),
	}
}

type Room struct {
	sync.Mutex
	roomId     string
	members    map[string]*Member
	register   chan Message
	unregister chan Message
	broadcast  chan Message
	createdBy  *Member
}

func newRoom(roomId string) *Room {
	return &Room{
		roomId:     roomId,
		members:    make(map[string]*Member),
		register:   make(chan Message),
		unregister: make(chan Message),
		broadcast:  make(chan Message),
		createdBy:  nil,
	}
}

func (r *Room) joinMember(m *Member) {
	r.Lock()
	defer r.Unlock()

	if _, ok := r.members[m.id]; !ok {
		r.members[m.id] = m
	}

	go m.readMessage()
	go m.sendMessage()
}

func (r *Room) addOwner(username string) {
	r.Lock()
	defer r.Unlock()
	owner := NewMember(r, &RegisterMessage{MemeberName: username}, nil)
	r.createdBy = owner
}

func (r *Room) isOwner(username string) bool {
	r.Lock()
	defer r.Unlock()
	return r.createdBy.memberName == username
}

func (r *Room) setOwnerConn(conn *websocket.Conn) {
	r.Lock()
	defer r.Unlock()
	r.createdBy.conn = conn
}

func (r *Room) addMember(username string, conn *websocket.Conn) error {
	r.Lock()
	defer r.Unlock()

	member := NewMember(r, &RegisterMessage{MemeberName: username}, conn)

	if _, ok := r.members[member.id]; !ok {
		r.members[member.id] = member
	} else {
		return errors.New("failed to add member to room")
	}

	return nil
}

func (rm *RoomManager) createRoom(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		return
	}

	username := r.PathValue("username")

	roomId := rand.Text()

	room := newRoom(roomId)
	room.addOwner(username)

	if _, ok := rm.rooms[roomId]; !ok {
		rm.rooms[roomId] = room
	} else {
		WriteJSON(w, http.StatusForbidden, Response{
			"failed to join the room",
			nil,
		})
	}

	WriteJSON(w, http.StatusAccepted, Response{
		"created room successfully",
		map[string]string{"roomId": roomId},
	})
}

func (rm *RoomManager) getRoom(roomId string) (*Room, error) {

	room, ok := rm.rooms[roomId]
	if !ok {
		return nil, errors.New("failed to get the room")
	}

	return room, nil
}

func (rm *RoomManager) getAllRoom(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		return
	}
	rooms := make([]RoomResponse, 0)

	for _, room := range rm.rooms {
		room.Lock()

		rooms = append(rooms, RoomResponse{
			RoomID:      room.roomId,
			MemberCount: len(room.members),
		})

		room.Unlock()
	}

	WriteJSON(w, http.StatusOK, Response{"rooms fetched successfully", rooms})
}

func (rm *RoomManager) joinRoom(w http.ResponseWriter, r *http.Request) {

	conn, err := upgradeConnection(w, r)
	if err != nil {
		log.Fatalf("failed to upgrade websocket connection %v", err)
		WriteJSON(w, http.StatusBadRequest, Response{
			"failed to upgrade websocket connection",
			err,
		})
		return
	}

	joinRoomRequest := new(JoinRoomRequest)

	if err := conn.ReadJSON(joinRoomRequest); err != nil {
		// WriteJSON(w, http.StatusBadRequest, Response{
		// 	"failed to parse the request body",
		// 	nil,
		// })
		log.Fatal("failed to parse the request body")
		return
	}

	room, err := rm.getRoom(joinRoomRequest.RoomId)
	if err != nil {
		// 	WriteJSON(w, http.StatusBadRequest, Response{
		// 		"failed to get the room",
		// 		nil,
		// 	})
		log.Fatal("failed to get the room")
		return
	}

	member := NewMember(room, &RegisterMessage{joinRoomRequest.Username}, conn)
	if room.isOwner(joinRoomRequest.Username) {
		room.setOwnerConn(conn)
	}

	room.joinMember(member)
	log.Println("member joined the room")
}
