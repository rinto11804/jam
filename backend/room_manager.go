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

func (rm *RoomManager) runRoom(roomId string) {
	room, ok := rm.rooms[roomId]
	if !ok {
		log.Printf("room %q not found", roomId)
		return
	}

	if len(room.members) == 0 {
		return
	}

	room.roomState = Running

	for message := range room.messageChannel {
		switch message.MessageType {

		case TimerEnd:
			for _, m := range room.members {
				m.send <- message
			}
		case TimerStart:
			for _, m := range room.members {
				m.send <- message
			}
		case Broadcast:
			for _, m := range room.members {
				if m.id == message.MemberId {
					continue
				}
				m.send <- message
			}
		}
	}

}

func (rm *RoomManager) createRoom(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		return
	}
	roomId := rand.Text()

	room := newRoom(roomId)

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
	}

	joinRoomRequest := new(JoinRoomRequest)

	if err := conn.ReadJSON(joinRoomRequest); err != nil {
		WriteJSON(w, http.StatusBadRequest, Response{
			"failed parse join request",
			err,
		})
	}

	room, err := rm.getRoom(joinRoomRequest.RoomId)
	if err != nil {
		log.Fatal("failed to get the room")
		WriteJSON(w, http.StatusBadRequest, Response{
			"failed to get the room",
			nil,
		})
	}

	member := NewMember(room, &RegisterMessage{joinRoomRequest.Username}, conn)

	room.joinMember(member)

	if room.roomState != Running {
		go rm.runRoom(room.roomId)
	}

	log.Println("member joined the room")

	go member.readMessage()
	go member.sendMessage()
}
