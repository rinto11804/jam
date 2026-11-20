package main

import (
	"log"
	"time"
)

const (
	GameDuration = 10 * time.Minute
)

type GameState struct {
	duration    time.Duration
	playerQueue *PlayerQueue
	drawer      *Member
	room        *Room
}

func NewGameState(duration time.Duration, queue *PlayerQueue, room *Room) *GameState {
	return &GameState{
		duration:    duration,
		playerQueue: queue,
		room:        room,
	}
}

func (g *GameState) StartTimer() {
	timer := time.NewTimer(g.duration)
	log.Println("starting timer for the game")
	g.room.messageChannel <- Message{"", TimerStart, GameStartMessage{Duration: GameDuration}}

	<-timer.C
	g.room.messageChannel <- Message{"", TimerEnd, nil}
}

func (g *GameState) ElectDrawer() {
	g.drawer = g.playerQueue.getNextPlayer()
}

func (g *GameState) ChooseDrawerWord() {

}
