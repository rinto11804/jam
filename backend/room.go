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
	broadcast   chan Message
	playerQueue *PlayerQueue
}

func newRoom(roomId string) *Room {
	return &Room{
		roomId:      roomId,
		members:     make(map[string]*Member),
		broadcast:   make(chan Message),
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
