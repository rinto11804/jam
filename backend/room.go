package main

import (
	"errors"
	"sync"

	"github.com/gorilla/websocket"
)

type RoomState string

const (
	Running  RoomState = "RUNNING"
	Inactive RoomState = "INACTIVE"
)

type Room struct {
	sync.Mutex
	roomState      RoomState
	roomId         string
	members        map[string]*Member
	messageChannel chan Message
	playerQueue    *PlayerQueue
	game           *GameState
}

func newRoom(roomId string) *Room {
	room := &Room{
		roomId:         roomId,
		members:        make(map[string]*Member),
		messageChannel: make(chan Message),
		roomState:      Inactive,
		playerQueue:    NewPlayerQueue(),
	}

	room.game = NewGameState(GameDuration, room.playerQueue, room)

	return room
}

func (r *Room) joinMember(m *Member) {
	r.Lock()
	defer r.Unlock()

	if _, ok := r.members[m.id]; !ok {
		r.members[m.id] = m
	}

	r.playerQueue.addPlayer(m)
}

func (r *Room) setMemberConn(memberID string, conn *websocket.Conn) error {
	r.Lock()
	defer r.Unlock()

	member, ok := r.members[memberID]
	if !ok {
		return errors.New("failed to find the member for memberID")
	}

	member.conn = conn

	return nil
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
