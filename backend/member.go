package main

import (
	"crypto/rand"

	"github.com/gorilla/websocket"
)

type Member struct {
	id         string
	memberName string
	conn       *websocket.Conn
	room       *Room
	send       chan Message
}

func NewMember(room *Room, registerMsg *RegisterMessage, conn *websocket.Conn) *Member {
	memberID := rand.Text()
	return &Member{
		id:         memberID,
		memberName: registerMsg.MemeberName,
		room:       room,
		conn:       conn,
		send:       make(chan Message),
	}
}

func (m *Member) readMessage() error {
	for {
		var msg any
		err := m.conn.ReadJSON(&msg)
		if err != nil {
			return err
		}
		m.room.messageChannel <- Message{m.id, Broadcast, msg}
	}
}

func (m *Member) sendMessage() error {

	for msg := range m.send {
		err := m.conn.WriteJSON(msg)
		if err != nil {
			return err
		}
	}

	return nil
}

func (m *Member) unregisterClient() error {
	err := m.conn.Close()
	if err != nil {
		return err
	}
	close(m.send)
	return nil
}
