package main

import (
	"encoding/json"
	"log"
	"net/http"
	"testing"

	"github.com/gorilla/websocket"
)

const (
	BaseUrl string = "http://localhost:3000"
	ROOMS   string = BaseUrl + "/rooms"
)

type RoomCreateResponse struct {
	RoomId string `json:"roomId"`
}

type CreateRoomResponse struct {
	Message string             `json:"message"`
	Data    RoomCreateResponse `json:"data"`
}

func TestCmdBroadcast(t *testing.T) {
	client := http.Client{}
	CreateRoom := ROOMS
	res, err := client.Post(CreateRoom, "application/json", nil)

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

	defer conn.Close()

	conn2, _, err := dialer.Dial("ws://localhost:3000/ws", nil)

	if err != nil {
		t.Errorf("failed to connect to the ws connection %v", err.Error())
	}

	defer conn2.Close()

	if err := conn.WriteJSON(JoinRoomRequest{RoomId: roomId, Username: "joe"}); err != nil {
		t.Error("failed to sent join request from connection 1")
	}

	if err := conn2.WriteJSON(JoinRoomRequest{RoomId: roomId, Username: "doe"}); err != nil {
		t.Error("failed to sent join request from connection 2")
	}

	var timerStartMessage any
	conn.ReadJSON(&timerStartMessage)
	t.Logf("%#v", timerStartMessage)
	log.Printf("%#v", timerStartMessage)

	// for range 5 {
	// 	conn.WriteJSON(map[string]any{"x": 1, "y": 10})
	// }

	// for range 5 {
	// 	var msg map[string]any
	// 	conn2.ReadJSON(&msg)

	// 	t.Errorf("expected %#v", msg)
	// }
	//

}
