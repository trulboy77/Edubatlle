import { TournamentLobby } from "@/components/tournament-lobby"

export default function TournamentLobbyPage({ params }: { params: { id: string } }) {
  return <TournamentLobby tournamentId={params.id} />
}
