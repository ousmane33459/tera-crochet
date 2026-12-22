import YarnIcon from "@/components/admin/YarnIcon";

export default function AdminBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#F3E6D6] via-[#F6EBDD] to-[#E6D0B2] px-5 py-6 shadow-sm sm:px-8 sm:py-8">
      <div className="relative z-10 max-w-[68%]">
        <p className="flex items-center gap-2 font-serif text-2xl text-ink sm:text-3xl">
          <span aria-hidden="true">👋</span> Bonjour Admin !
        </p>
        <p className="mt-2 text-sm leading-6 text-ink/75">
          Gérez vos commandes et suivez l&apos;activité de votre boutique.
        </p>
        <span className="mt-4 block h-1 w-16 rounded-full bg-gold" />
      </div>

      <YarnIcon className="absolute -right-3 -top-1 h-40 w-40 text-[#C9A26A]/70 sm:right-8 sm:h-48 sm:w-48" />
    </section>
  );
}