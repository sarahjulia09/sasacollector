import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import wolfchanImg from "@/assets/skzoo-wolfchan-avatar.png.asset.json";
import leebitImg from "@/assets/skzoo-leebit-avatar.png.asset.json";
import dwaekkiImg from "@/assets/skzoo-dwaekki-avatar.png.asset.json";
import jiniretImg from "@/assets/skzoo-jiniret-avatar.png.asset.json";
import hanquokkaImg from "@/assets/skzoo-hanquokka-avatar.png.asset.json";
import bbokariImg from "@/assets/skzoo-bbokari-avatar.png.asset.json";
import puppymImg from "@/assets/skzoo-puppym-avatar.png.asset.json";
import foxinyImg from "@/assets/skzoo-foxiny-avatar.png.asset.json";

/** Mascotes SKZOO disponíveis como ícone de perfil. Valor salvo: "skzoo:<id>". */
export const SKZOO = [
  { id: "wolfchan", name: "Wolf Chan", member: "Bang Chan", emoji: "🐺", image: wolfchanImg.url },
  { id: "leebit", name: "Leebit", member: "Lee Know", emoji: "🐰", image: leebitImg.url },
  { id: "dwaekki", name: "Dwaekki", member: "Changbin", emoji: "🐷", image: dwaekkiImg.url },
  { id: "jiniret", name: "Jiniret", member: "Hyunjin", emoji: "🦦", image: jiniretImg.url },
  { id: "hanquokka", name: "Han Quokka", member: "Han", emoji: "🐹", image: hanquokkaImg.url },
  { id: "bbokari", name: "BbokAri", member: "Felix", emoji: "🐥", image: bbokariImg.url },
  { id: "puppym", name: "PuppyM", member: "Seungmin", emoji: "🐶", image: puppymImg.url },
  { id: "foxiny", name: "FoxI.Ny", member: "I.N", emoji: "🦊", image: foxinyImg.url },
] as const;

/** Envia um arquivo para a pasta do usuário e devolve o caminho salvo. */
export async function uploadMedia(userId: string, folder: string, file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${userId}/${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, {
    contentType: file.type,
  });
  if (error) throw error;
  return path;
}

/** URL temporária para exibir uma imagem privada. */
export function useMediaUrl(path: string | null | undefined) {
  return useQuery({
    queryKey: ["media-url", path],
    enabled: !!path,
    staleTime: 50 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from("media").createSignedUrl(path!, 3600);
      if (error) throw error;
      return data.signedUrl;
    },
  });
}

export function useProfile(userId: string) {
  return useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, avatar_url, nickname")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}
