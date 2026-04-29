"use client";

import { useEffect, useState } from "react";
import { supabase, type Todo } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2 } from "lucide-react";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodos();
  }, []);

  async function fetchTodos() {
    const { data } = await supabase
      .from("todos")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setTodos(data);
    setLoading(false);
  }

  async function addTodo() {
    const trimmed = title.trim();
    if (!trimmed) return;
    const { data } = await supabase
      .from("todos")
      .insert({ title: trimmed, completed: false })
      .select()
      .single();
    if (data) setTodos((prev) => [data, ...prev]);
    setTitle("");
  }

  async function toggleTodo(todo: Todo) {
    const { data } = await supabase
      .from("todos")
      .update({ completed: !todo.completed })
      .eq("id", todo.id)
      .select()
      .single();
    if (data) setTodos((prev) => prev.map((t) => (t.id === data.id ? data : t)));
  }

  async function deleteTodo(id: number) {
    await supabase.from("todos").delete().eq("id", id);
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  const remaining = todos.filter((t) => !t.completed).length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-100 to-orange-300 flex items-start justify-center pt-20 px-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold text-slate-800">
            📝 TODO
          </CardTitle>
          {!loading && (
            <p className="text-sm text-slate-500">
              {remaining === 0 ? "すべて完了！" : `残り ${remaining} 件`}
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addTodo();
            }}
            className="flex gap-2"
          >
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="タスクを入力..."
              className="flex-1"
            />
            <Button type="submit" disabled={!title.trim()}>
              追加
            </Button>
          </form>

          {loading ? (
            <p className="text-center text-slate-400 py-8">読み込み中...</p>
          ) : todos.length === 0 ? (
            <p className="text-center text-slate-400 py-8">タスクがありません</p>
          ) : (
            <ul className="space-y-2">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="flex items-center gap-3 rounded-lg border bg-white px-4 py-3 shadow-sm"
                >
                  <Checkbox
                    checked={todo.completed}
                    onCheckedChange={() => toggleTodo(todo)}
                    id={`todo-${todo.id}`}
                  />
                  <label
                    htmlFor={`todo-${todo.id}`}
                    className={`flex-1 cursor-pointer text-sm ${
                      todo.completed
                        ? "line-through text-slate-400"
                        : "text-slate-700"
                    }`}
                  >
                    {todo.title}
                  </label>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="text-slate-400 hover:text-red-500 transition-colors"
                    aria-label="削除"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
