"use client";

type UserDTO = {
  id: string;
  name: string;
  createdAt: string;
};

export function UserCard({ user }: { user: UserDTO }) {
  return (
    <div className="rounded border border-white bg-black p-4 text-white">
      <h2 className="font-semibold text-white">{user.name}</h2>
      <p className="text-sm text-white">ID: {user.id}</p>
      <p className="text-sm text-white">Joined: {user.createdAt}</p>
    </div>
  );
}
