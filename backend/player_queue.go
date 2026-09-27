package main

type PlayerQueue struct {
	players []*Member
	ptr     int
}

func NewPlayerQueue() *PlayerQueue {
	return &PlayerQueue{
		players: make([]*Member, 0),
		ptr:     0,
	}
}

func (p *PlayerQueue) addPlayer(m *Member) {
	p.players = append(p.players, m)
}

func (p *PlayerQueue) getNextPlayer() *Member {
	m := p.players[p.ptr]
	p.ptr += (p.ptr + 1) % len(p.players)
	return m
}
