import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2, Moon } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { APP_NAME, APP_VERSION } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [lihat, setLihat] = useState(false);
  const [memproses, setMemproses] = useState(false);
  const [galat, setGalat] = useState("");

  async function masuk(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGalat("");
    setMemproses(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: sandi,
    });
    setMemproses(false);
    if (error) {
      setGalat(
        error.message?.toLowerCase().includes("invalid")
          ? "Email atau kata sandi salah."
          : "Tidak bisa masuk. Periksa koneksi internet lalu coba lagi."
      );
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-10">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="sk-plate sk-medal flex h-24 w-24 items-center justify-center rounded-full text-ink-800">
          <Moon className="h-12 w-12" strokeWidth={1.6} />
        </div>
        <h1 className="sk-deboss mt-4 font-display text-4xl font-extrabold">{APP_NAME}</h1>
        <p className="sk-deboss mt-1 text-sm font-extrabold">Katalog bunga &amp; catatan penjualan</p>
      </div>

      <form onSubmit={masuk} className="sk-card rb-pop space-y-4 p-5">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="sandi">Kata sandi</Label>
          <div className="relative">
            <Input
              id="sandi"
              type={lihat ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Kata sandi"
              className="pr-12"
              value={sandi}
              onChange={(e) => setSandi(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setLihat((v) => !v)}
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-700"
              aria-label={lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            >
              {lihat ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {galat && (
          <p role="alert" className="rounded-xl bg-[#f6d9d1] px-3 py-2 text-sm font-bold text-[#8a3b2a]">
            {galat}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={memproses}>
          {memproses ? <Loader2 className="h-5 w-5 animate-spin" /> : "Masuk"}
        </Button>
      </form>

      <p className="sk-deboss mt-6 text-center text-xs font-extrabold">
        {APP_NAME} {APP_VERSION}
      </p>
    </div>
  );
}
