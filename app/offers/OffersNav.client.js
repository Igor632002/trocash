"use client"
import React from "react"
import { createPortal } from "react-dom"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import styles from "./offers.module.css"
import { useOffersCopy } from "./OffersLanguage.client"
import { LANGUAGES } from "@/lib/uiResources"
import { useAuth } from "@/lib/hooks/useAuth"
import WishlistModal from "@/app/components/home/WishlistModal"
import NewWishModal from "@/app/components/home/NewWishModal"

export default function OffersNav() {
    const copy = useOffersCopy()
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const [isSmall, setIsSmall] = React.useState(false)
    const [mounted, setMounted] = React.useState(false)
    const [wishlistOpen, setWishlistOpen] = React.useState(false)
    const [newWishOpen, setNewWishOpen] = React.useState(false)
    const { user, loading: authLoading } = useAuth()

    const currentUrl = React.useMemo(() => {
        const search = searchParams?.toString()
        return search ? `${pathname}?${search}` : pathname
    }, [pathname, searchParams])

    React.useEffect(() => {
        setMounted(true)
        const mq = window.matchMedia('(max-width: 650px)')
        const onChange = e => setIsSmall(e.matches)
        onChange(mq)
        mq.addEventListener?.('change', onChange)
        return () => mq.removeEventListener?.('change', onChange)
    }, [])

    React.useEffect(() => {
        // reserve space at the bottom of the page so fixed nav doesn't cover content
        if (typeof document === 'undefined') return
        document.body.style.paddingBottom = isSmall ? '70px' : ''
        return () => { document.body.style.paddingBottom = '' }
    }, [isSmall])

    const navButtons = (
        <>
            <button onClick={() => {
                const storedLanguage = window.localStorage.getItem("trocash-language")
                const lang = LANGUAGES.find(({ code }) => code === storedLanguage)?.code ?? "pt"
                router.push(`/exchange/${lang}`)
            }}>{copy.offersExplore}</button>
            <button onClick={() => router.push(`/profile?returnTo=${encodeURIComponent(currentUrl)}`)}>{copy.accountModalTitle}</button>
            <button disabled={authLoading} onClick={() => {
                if (user) setWishlistOpen(true)
                else router.push("/auth")
            }}>{copy.navWish}</button>
            <button onClick={() => router.push("/chat")}>{copy.navMessages}</button>
            {/* <button onClick={() => router.push("/#how")}>{copy?.navHow || "Como funciona"}</button>
            <button onClick={() => router.push("/#premium")}>{copy?.navAbout || "Sobre"}</button> */}
        </>
    )

    // On small screens the nav is teleported to <body> via a portal so it isn't
    // trapped inside the header's containing block (the header uses backdrop-filter,
    // which makes `position: fixed` descendants pin to the header instead of the viewport).
    // The mobile navigation is styled independently because it is rendered in a portal.
    const navigation = (
        <nav className={`${styles.navigation}${isSmall ? ` ${styles.mobileNavigation}` : ""}`}>
            {navButtons}
        </nav>
    )
    return (
        <>
            {isSmall ? mounted && createPortal(navigation, document.body) : navigation}
            {mounted && (wishlistOpen || newWishOpen) && createPortal(
                <div className="home-profile-modal">
                    <WishlistModal
                        copy={copy}
                        user={user}
                        wishlistOpen={wishlistOpen}
                        setWishlistOpen={setWishlistOpen}
                        setNewWishOpen={setNewWishOpen}
                        setHeroActive={() => {}}
                    />
                    <NewWishModal
                        copy={copy}
                        user={user}
                        newWishOpen={newWishOpen}
                        setNewWishOpen={setNewWishOpen}
                        setWishlistOpen={setWishlistOpen}
                        setHeroActive={() => {}}
                    />
                </div>,
                document.body
            )}
        </>
    )
}