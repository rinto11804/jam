package main

type MessageType string

const (
	Register   MessageType = "REGISTER"
	Unregister MessageType = "UNREGISTER"
	DrawStart  MessageType = "DRAW_START"
	Broadcast  MessageType = "BROADCAST"
)

type RegisterMessage struct {
	MemeberName string `json:"clientName"`
}

type Message struct {
	MemberId    string      `json:"clientId"`
	MessageType MessageType `json:"messageType"`
	Message     string      `json:"message"`
}
