"use client"
import React from "react"
import { createPortal } from "react-dom"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import styles from "./offers.module.css"
import { useOffersCopy } from "./OffersLanguage.client"

export default function OffersNav() {
    const copy = useOffersCopy()
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const [isSmall, setIsSmall] = React.useState(false)
    const [mounted, setMounted] = React.useState(false)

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
            <button onClick={() => router.push("/#explore")}>{copy.offersExplore}</button>
            <button onClick={() => router.push(`/profile?returnTo=${encodeURIComponent(currentUrl)}`)}>{copy.accountModalTitle}</button>
            <button onClick={() => router.push("/#wishlist")}>{copy.navWish}</button>
            <button onClick={() => router.push("/chat")}>{copy.navMessages}</button>
            {/* <button onClick={() => router.push("/#how")}>{copy?.navHow || "Como funciona"}</button>
            <button onClick={() => router.push("/#premium")}>{copy?.navAbout || "Sobre"}</button> */}
        </>
    )

    // On small screens the nav is teleported to <body> via a portal so it isn't
    // trapped inside the header's containing block (the header uses backdrop-filter,
    // which makes `position: fixed` descendants pin to the header instead of the viewport).
    // The mobile navigation is styled independently because it is rendered in a portal.
    if (isSmall) {
        if (!mounted) return null
        return createPortal(
            <nav className={`${styles.navigation} ${styles.mobileNavigation}`}>
                {navButtons}
            </nav>,
            document.body
        )
    }

    return (
        <nav className={styles.navigation}>
            {navButtons}
        </nav>
    )
}