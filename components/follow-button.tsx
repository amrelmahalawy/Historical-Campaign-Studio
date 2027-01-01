"use client";

import { removeFollower, setFollow } from "@/lib/actions/social";
import { ActionForm, SubmitButton } from "./action-form";

/** Follow or unfollow a member. A plain form, so it works before the page's script loads. */
export function FollowButton({ userId, following, name }: { userId: number; following: boolean; name: string }) {
  return (
    <ActionForm action={setFollow}>
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="follow" value={following ? "0" : "1"} />
      <SubmitButton variant={following ? "quiet" : "sea"} size="sm" pendingLabel={following ? "Unfollowing…" : "Following…"}>
        {following ? "Following" : "Follow"}
        <span className="sr-only">
          {following ? `: stop following ${name}` : ` ${name}`}
        </span>
      </SubmitButton>
    </ActionForm>
  );
}

/** On your own followers list: take this follower off it. */
export function RemoveFollowerButton({ userId, name }: { userId: number; name: string }) {
  return (
    <ActionForm action={removeFollower} confirm={`Remove ${name} from your followers?`} showMessage={false}>
      <input type="hidden" name="userId" value={userId} />
      <SubmitButton variant="ghost" size="sm" pendingLabel="Removing…">
        Remove<span className="sr-only"> {name} from your followers</span>
      </SubmitButton>
    </ActionForm>
  );
}
