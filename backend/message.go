package main

import (
	"time"
)

type MessageType string

const (
	Register   MessageType = "register"
	Unregister MessageType = "unregister"
	DrawStart  MessageType = "draw_start"
	Broadcast  MessageType = "broadcast"
	TimerStart MessageType = "timer_start"
	TimerEnd   MessageType = "timer_end"
)

type RegisterMessage struct {
	MemeberName string `json:"clientName"`
}

type GameStartMessage struct {
	Duration time.Duration `json:"duration"`
}

type Message struct {
	MemberId    string      `json:"clientId"`
	MessageType MessageType `json:"messageType"`
	Content     any         `json:"content"`
}
