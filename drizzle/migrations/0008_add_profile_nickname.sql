ALTER TABLE public.profiles ADD COLUMN nickname text;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_nickname_length CHECK (nickname IS NULL OR char_length(nickname) BETWEEN 1 AND 40);