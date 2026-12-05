-- Which Done planner tasks a draft release was started from. tasks.release_id
-- is only set on publish, so a draft never marks work as shipped; deleting a
-- draft drops its rows here and the tasks are free again.
CREATE TABLE release_tasks (
  release_id  integer NOT NULL REFERENCES game_releases(id) ON DELETE CASCADE,
  task_id     integer NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  PRIMARY KEY (release_id, task_id),
  UNIQUE (task_id)
);
