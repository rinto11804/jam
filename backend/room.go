package main

import (
	"errors"
	"sync"

	"github.com/gorilla/websocket"
)

type Room struct {
	sync.Mutex
	roomId      string
	members     map[string]*Member
	register    chan Message
	unregister  chan Message
	broadcast   chan Message
	createdBy   *Member
	playerQueue *PlayerQueue
}

func newRoom(roomId string) *Room {
	return &Room{
		roomId:      roomId,
		members:     make(map[string]*Member),
		register:    make(chan Message),
		unregister:  make(chan Message),
		broadcast:   make(chan Message),
		createdBy:   nil,
		playerQueue: NewPlayerQueue(),
	}
}

func (r *Room) joinMember(m *Member) {
	r.Lock()
	defer r.Unlock()

	if _, ok := r.members[m.id]; !ok {
		r.members[m.id] = m
	}

	r.playerQueue.addPlayer(m)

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

func (r *Room) electDrawer() *Member {
	return r.playerQueue.getNextPlayer()
}

/*
Game plan: 
timer for around 10mins session in which multiple members plays
Select drawer
Drawer choose a word from set of three or four
Drawer starts drawing
other players guess the word 
*/
