package main

import (
	"encoding/json"
	"net/http"

	"github.com/gorilla/websocket"
)

type Response struct {
	Message string `json:"message"`
	Data    any    `json:"data"`
}

type JoinRoomRequest struct {
	RoomId   string `json:"roomId"`
	Username string `json:"username"`
}

type RoomResponse struct {
	RoomID      string `json:"roomId"`
	MemberCount int    `json:"memberCount"`
}

func WriteJSON(w http.ResponseWriter, status int, res Response) error {
	w.Header().Add("Content-Type", "application/json")
	w.WriteHeader(status)
	encoder := json.NewEncoder(w)
	if err := encoder.Encode(res); err != nil {
		return err
	}
	return nil
}

func WriteWSJson(conn *websocket.Conn, data any) {
	conn.WriteJSON(data)
}
