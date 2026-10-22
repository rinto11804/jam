package main

import (
	"encoding/json"
	"log"
	"net/http"
	"testing"

	"github.com/gorilla/websocket"
)

const (
	BASE_URL string = "http://localhost:3000"
	ROOMS    string = BASE_URL + "/rooms"
)

type RoomCreateResponse struct {
	RoomId string `json:"roomId"`
}

type CreateRoomResponse struct {
	Message string             `json:"message"`
	Data    RoomCreateResponse `json:"data"`
}

func TestE2E(t *testing.T) {
	client := http.Client{}
	CREATE_ROOM := ROOMS + "/joe"
	res, err := client.Post(CREATE_ROOM, "application/json", nil)

	if err != nil {
		t.Errorf("expected success response but got %v", err.Error())
	}

	if res.StatusCode != 202 {
		t.Errorf("expected status code %d but got %d", 200, res.StatusCode)
	}

	roomCreateResponse := CreateRoomResponse{}
	if err := json.NewDecoder(res.Body).Decode(&roomCreateResponse); err != nil {
		t.Errorf("failed to decode the json response")
	}

	roomId := roomCreateResponse.Data.RoomId
	log.Printf("roomId %v", roomId)

	dialer := websocket.DefaultDialer

	conn, res, err := dialer.Dial("ws://localhost:3000/ws", nil)

	if err != nil {
		t.Errorf("failed to connect to the ws connection %v", err.Error())
	}

	if err := conn.WriteJSON(JoinRoomRequest{RoomId: roomId, Username: "joe"}); err != nil {
		t.Error("failed to sent join request")
	}

	for range 5 {
		conn.WriteJSON(map[string]any{"x": 1, "y": 10})
	}
}
