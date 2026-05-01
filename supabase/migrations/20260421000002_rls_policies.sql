-- Migration 2: RLS有効化とポリシー設定

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE writing_styles ENABLE ROW LEVEL SECURITY;

-- users RLSポリシー
CREATE POLICY "users_select_own" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_insert_own" ON users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own" ON users FOR UPDATE USING (auth.uid() = id);

-- tasks RLSポリシー
CREATE POLICY "tasks_select_own" ON tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "tasks_insert_own" ON tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "tasks_update_own" ON tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "tasks_delete_own" ON tasks FOR DELETE USING (auth.uid() = user_id);

-- documents RLSポリシー
CREATE POLICY "documents_select_own" ON documents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "documents_insert_own" ON documents FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "documents_update_own" ON documents FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "documents_delete_own" ON documents FOR DELETE USING (auth.uid() = user_id);

-- writing_styles RLSポリシー
CREATE POLICY "writing_styles_select_own" ON writing_styles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "writing_styles_insert_own" ON writing_styles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "writing_styles_update_own" ON writing_styles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "writing_styles_delete_own" ON writing_styles FOR DELETE USING (auth.uid() = user_id);
