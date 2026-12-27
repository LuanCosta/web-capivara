export const VOTING_PAGE_SIZE = 20;
type Params = Pick<URLSearchParams, "get">;
export function votingOffset(params: Params) {
  const value = Number(params.get("offset"));
  return Number.isInteger(value) && value >= 0 && value <= 1000 ? value : 0;
}

export function validVotingId(id: string) {
  return /^[1-9]\d{0,9}$/.test(id) && Number(id) <= 2147483647;
}

export function validParty(party: string) {
  return /^[\p{L}\p{N}][\p{L}\p{N} .-]{0,39}$/u.test(party);
}

export function votingPath(params: Params, candidateId?: string) {
  const query = new URLSearchParams({
    substantiveOnly: "true",
    limit: String(VOTING_PAGE_SIZE),
    offset: String(votingOffset(params)),
  });
  if (candidateId === undefined) {
    const party = params.get("party")?.trim();
    if (party) {
      if (!validParty(party)) return null;
      query.set("party", party);
    }
    return `/representatives/voters?${query}`;
  }
  if (!validVotingId(candidateId)) return null;
  const position = params.get("position");
  if (position) {
    if (!["FOR", "AGAINST", "ABSTENTION"].includes(position)) return null;
    query.set("position", position);
  }
  const search = params.get("search")?.trim().slice(0, 200);
  if (search) query.set("search", search);
  return `/representatives/${candidateId}/votes/grouped?${query}`;
}
