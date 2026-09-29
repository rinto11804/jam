package main

import (
	"crypto/rand"
	"errors"
	"log"
	"net/http"
)

type RoomManager struct {
	rooms map[string]*Room
}

func NewRoomManager() *RoomManager {
	return &RoomManager{
		rooms: make(map[string]*Room),
	}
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

func (rm *RoomManager) handleGame(w http.ResponseWriter, r *http.Request) {

}
