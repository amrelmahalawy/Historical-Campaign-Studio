"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, run, type ActionState } from "@/lib/action";
import { actor, can } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { audit } from "@/lib/events";
import { GAME_STATUS, type GameStatus } from "@/lib/games/labels";
import { PERMISSIONS } from "@/lib/permissions";
import { refreshGame } from "@/lib/refresh";
import { formObject, hexColor, id, optionalId, optionalSafeUrl, optionalText, position, slug, text } from "@/lib/validate";

const STATUSES = Object.keys(GAME_STATUS) as [GameStatus, ...GameStatus[]];

export async function saveGame(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.GAMES_MANAGE);
    const input = z
      .object({
        id: z.union([z.literal(""), id]).default(""),
        title: text(80, "Title"),
        slug,
        description: optionalText(4000).default(null),
        robloxUrl: optionalSafeUrl.default(null),
        bannerColor: hexColor,
        status: z.enum(STATUSES, { message: "Choose a status." }).default("in_development"),
        banner: optionalId.default(null),
        position
      })
      .parse(formObject(fd));

    const clash = await one<{ id: number }>("SELECT id FROM games WHERE slug = $1", [input.slug]);
    if (clash && clash.id !== input.id) fail("Another game already uses that URL name.");

    if (input.banner) {
      const media = await one<{ id: number }>("SELECT id FROM media WHERE id = $1 AND bucket = 'media'", [input.banner]);
      if (!media) fail("That banner image is no longer available. Add it again.");
    }

    const before = input.id ? await one<{ status: GameStatus }>("SELECT status FROM games WHERE id = $1", [input.id]) : null;
    if (input.id && !before) fail("That game no longer exists.");
    const previous: GameStatus = before?.status ?? "in_development";
    if (input.status !== previous && !can(me, PERMISSIONS.RELEASES_PUBLISH)) {
      fail("You can't change a game's label. Ask someone who can publish releases.");
    }

    const values = [input.title, input.slug, input.description, input.robloxUrl, input.bannerColor, input.status, input.banner, input.position];
    if (input.id) {
      await query(
        `UPDATE games SET title = $1, slug = $2, description = $3, roblox_url = $4, banner_color = $5,
           status = $6, banner_media_id = $7, position = $8 WHERE id = $9`,
        [...values, input.id]
      );
      await audit(me.id, "game.update", "game", input.id, { title: input.title, status: input.status });
      refreshGame(input.id);
      return "Game saved.";
    }
    const row = await one<{ id: number }>(
      `INSERT INTO games (title, slug, description, roblox_url, banner_color, status, banner_media_id, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      values
    );
    await audit(me.id, "game.create", "game", row!.id, { title: input.title });
    refreshGame(row!.id);
    redirect(`/dashboard/games/${row!.id}`);
  });
}

export async function deleteGame(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.GAMES_MANAGE);
    const gameId = id.parse(fd.get("id"));
    await query("DELETE FROM games WHERE id = $1", [gameId]);
    await audit(me.id, "game.delete", "game", gameId);
    refreshGame(gameId);
    redirect("/dashboard/games");
  });
}
