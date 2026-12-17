import { type View, type Voter } from "../lib/election";

export const github = "https://github.com/masiarek/star-voting-organizer";
export const ties =
  "https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/index.html#which-round-tied";
export const signIn = "/signin-with-chatgpt?return_to=%2F";
export const ref = (e: View) => e.id.slice(0, 6).toUpperCase();
export const count = (e: View) => e.voters.filter((v) => v.voted).length;
export const manage = (e: View) => "#election/" + e.id;
export const message = (e: View, v: Voter) => "#inbox/" + e.id + "/" + v.id;
export const date = (n: number) =>
  new Date(n).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export const addresses = (n: number) =>
  n + " " + (n === 1 ? "voter" : "voters");
export function Status({ e }: { e: View }) {
  return <span className={"badge " + e.status}>{e.status}</span>;
}
export type Submit = (
  body: object,
  after: (value: { election?: View }) => void,
) => void;
export type Prompt = {
  title: string;
  detail: string;
  button: string;
  danger?: boolean;
  accept: () => void;
};
