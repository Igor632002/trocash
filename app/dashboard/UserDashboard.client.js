"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogoMark, Wordmark } from "@/components/LogoMark";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/hooks/useAuth";
import { fetchUserConversations } from "@/lib/dal/chat";
import { copy as UI_COPY } from "@/lib/uiResources";
import { getOfferImageAlt } from "@/lib/offerImageAlt";
import WishlistModal from "@/app/components/home/WishlistModal";
import NewWishModal from "@/app/components/home/NewWishModal";
import styles from "./dashboard.module.css";

const LANGUAGES = ["pt", "en", "uk"];

const TEXT = {
  pt: {
    welcome: "Olá", subtitle: "Bem-vindo ao seu espaço pessoal", settings: "Configurações",
    swaps: "As minhas trocas", wishes: "Os meus desejos", messages: "Mensagens", notifications: "Notificações",
    tradesTab: "As minhas trocas", wishesTab: "Os meus desejos", messagesTab: "Mensagens", historyTab: "Histórico",
    viewAll: "Ver todas", tradesDescription: "Acompanhe aqui todas as suas trocas.", emptyTrades: "Ainda não publicou nenhuma oferta.",
    category: "Categoria", noCategory: "Oferta", completed: "Troca concluída", active: "Ativa", paused: "Pausada", removed: "Removida",
    pending: "Em negociação", noWishes: "Ainda não tem desejos guardados.", wishlistDescription: "Lista de itens que gostaria de receber em troca.",
    noMessages: "Ainda não tem mensagens.", lastMessage: "Sem mensagens", quickAccess: "Acesso rápido", createWish: "Criar um desejo",
    publishSwap: "Publicar uma troca", openMessages: "As minhas mensagens", myAccount: "A minha conta", footer: "Troque. Partilhe. Reutilize.",
    loading: "A carregar o seu espaço...", loadError: "Não foi possível carregar os dados da conta.", signIn: "Iniciar sessão",
    account: "Conta", language: "Idioma", menu: "Menu", profileLetter: "U",
  },
  en: {
    welcome: "Hello", subtitle: "Welcome to your personal space", settings: "Settings",
    swaps: "My swaps", wishes: "My wishes", messages: "Messages", notifications: "Notifications",
    tradesTab: "My swaps", wishesTab: "My wishes", messagesTab: "Messages", historyTab: "History",
    viewAll: "View all", tradesDescription: "Keep track of all your swaps here.", emptyTrades: "You haven't posted an offer yet.",
    category: "Category", noCategory: "Offer", completed: "Swap completed", active: "Active", paused: "Paused", removed: "Removed",
    pending: "In negotiation", noWishes: "You don't have any saved wishes yet.", wishlistDescription: "Items you'd like to receive in a swap.",
    noMessages: "You don't have any messages yet.", lastMessage: "No messages", quickAccess: "Quick access", createWish: "Create a wish",
    publishSwap: "Post a swap", openMessages: "My messages", myAccount: "My account", footer: "Swap. Share. Reuse.",
    loading: "Loading your dashboard...", loadError: "Could not load your account data.", signIn: "Sign in",
    account: "Account", language: "Language", menu: "Menu", profileLetter: "U",
  },
  uk: {
    welcome: "Вітаємо", subtitle: "Ласкаво просимо до особистого кабінету", settings: "Налаштування",
    swaps: "Мої обміни", wishes: "Мої побажання", messages: "Повідомлення", notifications: "Сповіщення",
    tradesTab: "Мої обміни", wishesTab: "Мої побажання", messagesTab: "Повідомлення", historyTab: "Історія",
    viewAll: "Переглянути всі", tradesDescription: "Тут можна стежити за своїми обмінами.", emptyTrades: "Ви ще не опублікували жодної пропозиції.",
    category: "Категорія", noCategory: "Оголошення", completed: "Обмін завершено", active: "Активне", paused: "Призупинене", removed: "Видалене",
    pending: "Домовляєтеся", noWishes: "У вас ще немає збережених побажань.", wishlistDescription: "Речі, які ви хотіли б отримати в обмін.",
    noMessages: "У вас ще немає повідомлень.", lastMessage: "Повідомлень поки немає", quickAccess: "Швидкий доступ", createWish: "Створити побажання",
    publishSwap: "Опублікувати обмін", openMessages: "Мої повідомлення", myAccount: "Мій профіль", footer: "Обмінюйтесь. Діліться. Повторно використовуйте.",
    loading: "Завантажуємо кабінет...", loadError: "Не вдалося завантажити дані облікового запису.", signIn: "Увійти",
    account: "Обліковий запис", language: "Мова", menu: "Меню", profileLetter: "К",
  },
};

function Icon({ name, size = 22 }) {
  const paths = {
    swaps: <><path d="M4 7h15l-3-3" /><path d="M20 17H5l3 3" /><path d="M19 7l-3 3M5 17l3-3" /></>,
    heart: <path d="M20.8 8.7c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.8 2.3Z" />,
    message: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.8 8.8 0 0 1-3.5-.7L4 20l1.5-3.7A7.2 7.2 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z" /><path d="M8 12h.01M12 12h.01M16 12h.01" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18" /></>,
    plus: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
    shield: <><path d="m12 3 8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-4" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  };

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function formatDate(value, lang) {
  if (!value) return "";
  const locale = lang === "uk" ? "uk-UA" : lang === "en" ? "en-GB" : "pt-PT";
  return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}

function getOfferImage(offer) {
  return offer.image_url || offer.photo_urls?.[0] || "/placeholder.png";
}

export default function UserDashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [lang, setLang] = useState("pt");
  const [profile, setProfile] = useState(null);
  const [offers, setOffers] = useState([]);
  const [wishes, setWishes] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeTab, setActiveTab] = useState("trades");
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [newWishOpen, setNewWishOpen] = useState(false);
  const [wishToEdit, setWishToEdit] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const copy = TEXT[lang];

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("trocash-language");
    if (LANGUAGES.includes(storedLanguage)) setLang(storedLanguage);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/auth");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;

    async function loadDashboard() {
      setLoadingData(true);
      setLoadError("");
      try {
        const [profileResult, offersResult, wishesResult, chatResult] = await Promise.all([
          supabase.from("profiles").select("display_name, area").eq("id", user.id).maybeSingle(),
          supabase.from("offers").select("*").eq("owner_id", user.id).order("created_at", { ascending: false }),
          supabase.from("wishes").select("*").eq("owner_id", user.id).neq("status", "deleted").order("created_at", { ascending: false }),
          fetchUserConversations(user.id),
        ]);

        if (profileResult.error) throw profileResult.error;
        if (offersResult.error) throw offersResult.error;
        if (wishesResult.error) throw wishesResult.error;
        if (!active) return;

        setProfile(profileResult.data);
        setOffers(offersResult.data || []);
        setWishes(wishesResult.data || []);
        setConversations(chatResult || []);
      } catch (error) {
        console.error("User dashboard load failed", error);
        if (active) setLoadError(error?.message || copy.loadError);
      } finally {
        if (active) setLoadingData(false);
      }
    }

    loadDashboard();
    return () => { active = false; };
  }, [user?.id, refreshKey]);

  const unreadCount = useMemo(
    () => conversations.reduce((total, conversation) => total + (conversation.unreadCount || 0), 0),
    [conversations]
  );
  const completedOffers = useMemo(() => offers.filter((offer) => offer.status === "done"), [offers]);
  const visibleOffers = useMemo(
    () => activeTab === "history" ? completedOffers : offers.filter((offer) => offer.status !== "done"),
    [activeTab, completedOffers, offers]
  );
  const displayName = [
    profile?.display_name,
    user?.user_metadata?.display_name,
    user?.user_metadata?.full_name,
    user?.email?.split("@")[0],
  ].find((name) => typeof name === "string" && name.trim())?.trim() || copy.account;
  const displayInitial = Array.from(displayName)[0]?.toUpperCase() || copy.profileLetter;

  function changeLanguage(language) {
    if (!LANGUAGES.includes(language)) return;
    window.localStorage.setItem("trocash-language", language);
    document.documentElement.lang = language;
    setLang(language);
  }

  function handleWishlistOpenChange(open) {
    setWishlistOpen(open);
    if (open) setRefreshKey((key) => key + 1);
  }

  function openWishEditor(wish) {
    setWishToEdit(wish);
    setNewWishOpen(true);
  }

  function openNewWish() {
    setWishToEdit(null);
    setNewWishOpen(true);
  }

  if (authLoading || !user || loadingData) {
    return <main className={styles.loading}>{copy.loading}</main>;
  }

  const tabs = [
    { id: "trades", label: copy.tradesTab, icon: "swaps" },
    { id: "wishes", label: copy.wishesTab, icon: "heart" },
    { id: "messages", label: copy.messagesTab, icon: "message" },
    { id: "history", label: copy.historyTab, icon: "calendar" },
  ];

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="troCASH">
          <LogoMark size={48} />
          <Wordmark compact />
        </Link>
        <div className={styles.headerActions}>
          <div className={styles.languagePicker} aria-label={copy.language}>
            {LANGUAGES.map((language) => (
              <button
                type="button"
                key={language}
                className={lang === language ? styles.languageActive : ""}
                onClick={() => changeLanguage(language)}
                aria-pressed={lang === language}
              >
                {language.toUpperCase()}
              </button>
            ))}
          </div>
          <Link href="/profile" className={styles.avatar} aria-label={copy.myAccount}>
            {displayInitial}
          </Link>
          <button type="button" className={styles.menuButton} onClick={() => setMenuOpen((open) => !open)} aria-label={copy.menu} aria-expanded={menuOpen}>
            <Icon name="menu" />
          </button>
        </div>
        {menuOpen && (
          <nav className={styles.menu}>
            <Link href="/offers/new">{copy.publishSwap}</Link>
            <Link href="/chat">{copy.messages}</Link>
            <Link href="/profile/settings">{copy.settings}</Link>
          </nav>
        )}
      </header>

      <div className={styles.content}>
        <section className={styles.welcome}>
          <div className={styles.userIcon}><span>{displayInitial}</span></div>
          <div className={styles.welcomeText}>
            <h1>{copy.welcome}, {displayName}!</h1>
            <p>{copy.subtitle}</p>
          </div>
          <Link href="/profile/settings" className={styles.settingsButton}>
            <Icon name="shield" size={18} />
            <span>{copy.settings}</span>
          </Link>
        </section>

        {loadError && <p className={styles.error} role="alert">{copy.loadError} {loadError}</p>}

        <section className={styles.stats} aria-label={copy.quickAccess}>
          {[
            { key: "trades", title: copy.swaps, count: offers.length, icon: "swaps" },
            { key: "wishes", title: copy.wishes, count: wishes.length, icon: "heart" },
            { key: "messages", title: copy.messages, count: conversations.length, icon: "message" },
            { key: "messages", title: copy.notifications, count: unreadCount, icon: "bell" },
          ].map((stat, index) => (
            <button type="button" className={styles.statCard} key={`${stat.title}-${index}`} onClick={() => setActiveTab(stat.key)}>
              <span className={styles.statIcon}><Icon name={stat.icon} /></span>
              <span className={styles.statTitle}>{stat.title}</span>
              <strong>{stat.count}</strong>
              <span className={styles.statArrow}><Icon name="arrow" size={17} /></span>
            </button>
          ))}
        </section>

        <nav className={styles.tabs} aria-label={copy.menu}>
          {tabs.map((tab) => (
            <button type="button" key={tab.id} className={activeTab === tab.id ? styles.tabActive : styles.tab} onClick={() => setActiveTab(tab.id)}>
              <Icon name={tab.icon} size={19} />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        {loadError ? (
          <section className={styles.panel}><p>{copy.loadError}</p></section>
        ) : activeTab === "wishes" ? (
          <WishSection wishes={wishes} copy={copy} lang={lang} onViewAll={() => setWishlistOpen(true)} onEdit={openWishEditor} />
        ) : activeTab === "messages" ? (
          <section className={styles.panel}>
            <SectionHeading title={copy.messagesTab} onClick={() => router.push("/chat")} action={copy.viewAll} />
            {conversations.length ? conversations.slice(0, 5).map((conversation) => {
              const otherUser = conversation.user1_id === user.id ? conversation.user2 : conversation.user1;
              return (
                <button type="button" key={conversation.conversation_id} className={styles.messageRow} onClick={() => router.push(`/chat/${conversation.conversation_id}`)}>
                  <img src={conversation.offers?.image_url || "/placeholder.png"} alt={conversation.offers?.image_url ? getOfferImageAlt(conversation.offers.title, UI_COPY[lang]) : ""} />
                  <span><strong>{otherUser?.display_name || conversation.offers?.title || copy.messages}</strong><small>{conversation.lastMessage?.message || copy.lastMessage}</small></span>
                  {conversation.unreadCount > 0 && <b className={styles.unread}>{conversation.unreadCount}</b>}
                </button>
              );
            }) : <p className={styles.empty}>{copy.noMessages}</p>}
          </section>
        ) : (
          <section className={styles.panel}>
            <SectionHeading
              title={activeTab === "history" ? copy.historyTab : copy.tradesTab}
              description={activeTab === "history" ? copy.completed : copy.tradesDescription}
              onClick={() => router.push(`/offers?owner=${user.id}`)}
              action={copy.viewAll}
            />
            {visibleOffers.length ? visibleOffers.slice(0, 4).map((offer) => (
              <Link href={`/offers/${offer.id}?lang=${lang}`} key={offer.id} className={styles.offerRow}>
                <img src={getOfferImage(offer)} alt={offer.image_url || offer.photo_urls?.[0] ? getOfferImageAlt(offer.title, UI_COPY[lang]) : ""} />
                <span className={styles.offerDetails}>
                  <strong>{offer.title}</strong>
                  <small>{copy.category}: {offer.category?.name || offer.kind || copy.noCategory}</small>
                </span>
                <span className={`${styles.status} ${offer.status === "done" ? styles.statusDone : offer.status === "paused" ? styles.statusPaused : ""}`}>
                  {offer.status === "done" ? copy.completed : offer.status === "paused" ? copy.paused : offer.status === "removed" ? copy.removed : offer.status === "active" ? copy.active : copy.pending}
                </span>
                <span className={styles.offerDate}><Icon name="calendar" size={15} />{formatDate(offer.created_at, lang)}</span>
                <span className={styles.rowArrow}>›</span>
              </Link>
            )) : <p className={styles.empty}>{activeTab === "history" ? copy.emptyTrades : copy.emptyTrades}</p>}
          </section>
        )}

        {activeTab === "trades" && <WishSection wishes={wishes} copy={copy} lang={lang} onViewAll={() => setWishlistOpen(true)} onEdit={openWishEditor} compact />}

        <section className={styles.quick}>
          <h2><span>☆</span>{copy.quickAccess}</h2>
          <div className={styles.quickGrid}>
            <button type="button" onClick={openNewWish}><Icon name="plus" /><span>{copy.createWish}</span></button>
            <Link href="/offers/new"><Icon name="swaps" /><span>{copy.publishSwap}</span></Link>
            <Link href="/chat"><Icon name="message" /><span>{copy.openMessages}</span></Link>
            <Link href="/profile"><Icon name="shield" /><span>{copy.myAccount}</span></Link>
          </div>
        </section>

        <footer className={styles.footer}><span />troCASH — {copy.footer}<span /></footer>
      </div>

      <div className="home-profile-modal">
        <WishlistModal
          copy={{ ...UI_COPY[lang], ...getWishModalCopy(lang) }}
          user={user}
          wishlistOpen={wishlistOpen}
          setWishlistOpen={handleWishlistOpenChange}
          setNewWishOpen={(open) => { if (open) openNewWish(); else setNewWishOpen(false); }}
          setWishlistReturnTo={() => {}}
          setHeroActive={() => {}}
          onWishDeleted={(id) => setWishes((current) => current.filter((wish) => wish.id !== id))}
        />
        <NewWishModal
          copy={{ ...UI_COPY[lang], ...getWishModalCopy(lang) }}
          user={user}
          newWishOpen={newWishOpen}
          setNewWishOpen={setNewWishOpen}
          setWishlistOpen={handleWishlistOpenChange}
          setHeroActive={() => {}}
          wishToEdit={wishToEdit}
          onWishSaved={(updatedWish) => setWishes((current) => current.map((wish) => wish.id === updatedWish.id ? { ...wish, ...updatedWish } : wish))}
        />
      </div>
    </main>
  );
}

function SectionHeading({ title, description, action, onClick }) {
  return (
    <div className={styles.sectionHeading}>
      <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
      <button type="button" onClick={onClick}>{action}<Icon name="arrow" size={16} /></button>
    </div>
  );
}

function WishSection({ wishes, copy, lang, onViewAll, onEdit, compact = false }) {
  const visibleWishes = wishes.slice(0, compact ? 5 : 8);
  return (
    <section className={`${styles.panel} ${compact ? styles.wishPanel : ""}`}>
      <SectionHeading title={copy.wishesTab} description={copy.wishlistDescription} onClick={onViewAll} action={copy.viewAll} />
      {visibleWishes.length ? (
        <div className={styles.wishGrid}>
          {visibleWishes.map((wish) => {
            const image = wish.image_url;
            return (
              <button type="button" className={`${styles.wishCard} ${image ? styles.wishCardWithImage : ""}`} key={wish.id} onClick={() => onEdit(wish)}>
                {image ? <img src={image} alt={wish.title} /> : <span className={styles.wishPlaceholder}><Icon name="heart" size={28} /></span>}
                <span>{wish.title}</span>
                <small>{formatDate(wish.created_at, lang)}</small>
              </button>
            );
          })}
        </div>
      ) : <p className={styles.empty}>{copy.noWishes}</p>}
    </section>
  );
}

function getWishModalCopy(lang) {
  const translations = {
    pt: {
      wishlistTitle: "Lista de Desejos", wishlistDescription: "Guarda aquilo que queres encontrar através de uma troca.", wishlistAddButton: "Adicionar desejo +",
      noWishesMessage: "Não há desejos ativos.", wishEditButton: "Editar", wishHideButton: "Ocultar", wishShowButton: "Mostrar", wishDeleteButton: "Eliminar",
      wishImageLabel: "Imagem de exemplo (opcional)", wishImageAddButton: "Adicionar imagem", wishImageRemoveButton: "Remover imagem",
      wishImageInvalid: "Escolha uma imagem JPEG, PNG, WebP, GIF ou AVIF.", wishImageTooLarge: "A imagem deve ter no máximo 5 MB.",
      wishEditingLabel: "A editar desejo", saveButton: "Guardar", cancelButton: "Cancelar", newWishTitle: "Criar desejo",
      newWishDescription: "Descreva o que quer encontrar através de uma troca.", wishTitleLabel: "Título do desejo", wishTitlePlaceholder: "Ex.: bicicleta, tapete, portátil...",
      descriptionLabel: "Descrição", wishDescriptionPlaceholder: "O que procura exatamente e em que estado...",
      notesLabel: "Notas", wishNotesPlaceholder: "Preferências adicionais, orçamento, condições...",
      createWishButton: "Criar desejo", saving: "A guardar…", loadingWishes: "A carregar...",
    },
    en: {
      wishlistTitle: "My wishes", wishlistDescription: "Save what you want to find through a swap.", wishlistAddButton: "Add a wish +",
      noWishesMessage: "There are no active wishes.", wishEditButton: "Edit", wishHideButton: "Hide", wishShowButton: "Show", wishDeleteButton: "Delete",
      wishImageLabel: "Example image (optional)", wishImageAddButton: "Add image", wishImageRemoveButton: "Remove image",
      wishImageInvalid: "Choose a JPEG, PNG, WebP, GIF, or AVIF image.", wishImageTooLarge: "The image must be 5 MB or smaller.",
      wishEditingLabel: "Editing wish", saveButton: "Save", cancelButton: "Cancel", newWishTitle: "Create a wish",
      newWishDescription: "Describe what you want to find through a swap.", wishTitleLabel: "Wish title", wishTitlePlaceholder: "e.g. bicycle, rug, laptop...",
      descriptionLabel: "Description", wishDescriptionPlaceholder: "What are you looking for, and in what condition?",
      notesLabel: "Notes", wishNotesPlaceholder: "Additional preferences, budget, conditions...",
      createWishButton: "Create wish", saving: "Saving…", loadingWishes: "Loading...",
    },
    uk: {
      wishlistTitle: "Мої побажання", wishlistDescription: "Збережіть те, що хочете знайти шляхом обміну.", wishlistAddButton: "Додати побажання +",
      noWishesMessage: "Немає активних побажань.", wishEditButton: "Змінити", wishHideButton: "Приховати", wishShowButton: "Показати", wishDeleteButton: "Видалити",
      wishImageLabel: "Зображення-приклад (необов’язково)", wishImageAddButton: "Додати зображення", wishImageRemoveButton: "Видалити зображення",
      wishImageInvalid: "Оберіть зображення JPEG, PNG, WebP, GIF або AVIF.", wishImageTooLarge: "Розмір зображення має бути не більше 5 МБ.",
      wishEditingLabel: "Редагування побажання", saveButton: "Зберегти", cancelButton: "Скасувати", newWishTitle: "Створити побажання",
      newWishDescription: "Опишіть, що ви хочете знайти шляхом обміну.", wishTitleLabel: "Назва побажання", wishTitlePlaceholder: "Наприклад: велосипед, килим, ноутбук...",
      descriptionLabel: "Опис", wishDescriptionPlaceholder: "Що саме шукаєте та в якому стані?",
      notesLabel: "Нотатки", wishNotesPlaceholder: "Додаткові побажання, бюджет, умови...",
      createWishButton: "Створити побажання", saving: "Збереження…", loadingWishes: "Завантаження...",
    },
  };
  return translations[lang];
}
