import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { ChevronDown } from "lucide-react"

type IconProps = { className?: string; size?: number | string }

const columns = [
  {
    title: "Watch",
    links: [
      { label: "Live TV", href: "#live-tv" },
      { label: "Continue Watching", href: "#my-list" },
      { label: "New Episodes", href: "#explore" },
      { label: "Explore Catalog", href: "#explore" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Quran & Reflections", href: "#explore/quran-reflections" },
      { label: "Documentaries", href: "#explore/documentaries" },
      { label: "Hajj & Umrah", href: "#explore/hajj-umrah" },
      { label: "History & Seerah", href: "#explore/history-seerah" },
      { label: "Kids & Family", href: "#explore/kids-family" },
    ],
  },
  {
    title: "Articles",
    links: [
      { label: "Newest Articles", href: "#articles" },
      { label: "Community", href: "#articles/community" },
      { label: "Heritage", href: "#articles/heritage" },
      { label: "Business & Finance", href: "#articles/business-finance" },
      { label: "Food & Culture", href: "#articles/food-culture" },
    ],
  },
  {
    title: "Channel",
    links: [
      { label: "Home", href: "#home" },
      { label: "Prayer & Adhkar", href: "#prayer" },
      { label: "Donate", href: "#donate" },
      { label: "Sign up", href: "#signup" },
      { label: "Sign in", href: "#signin" },
      { label: "Privacy & Terms", href: "#home" },
    ],
  },
]

const socials = [
  { label: "X", href: "#home", icon: (p: IconProps) => <XOutlineMark {...p} /> },
  { label: "YouTube", href: "#live-tv", icon: (p: IconProps) => <YoutubeMark {...p} /> },
  { label: "LinkedIn", href: "#articles", icon: (p: IconProps) => <LinkedinBoxMark {...p} /> },
]

const locales = [
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
  { code: "fr", label: "Français" },
  { code: "tr", label: "Türkçe" },
  { code: "ms", label: "Bahasa" },
]

export default function FooterBlock() {
  const [locale, setLocale] = React.useState(locales[0])
  const isDark = true

  return (
    <section
      className={cn(
        "ic-site-footer flex w-full items-center justify-center border-t border-border px-[clamp(20px,3.4vw,52px)] py-16 text-foreground transition-colors",
        isDark ? "bg-[#131015]" : "bg-muted/30"
      )}
    >
      <footer className="mx-auto w-full max-w-[1440px]">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:grid-cols-6">
          <div className="col-span-2 sm:col-span-3 md:col-span-2">
            <a href="#home" className="inline-flex items-center gap-2.5">
              <img
                src="/assets/aistudio/Image_8b61a9cc.png"
                alt="Islam Channel"
                className={cn(
                  "h-7 w-auto object-contain transition-[filter]",
                  !isDark && "invert"
                )}
                referrerPolicy="no-referrer"
              />
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Faith-inspired broadcasts, original documentaries, Quran
              reflections, and family programmes streaming live and on demand.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {socials.map((social) => (
                <Button
                  key={social.label}
                  variant="outline"
                  size="icon"
                  nativeButton={false}
                  aria-label={social.label}
                  className="rounded-lg"
                  render={<a href={social.href} />}
                >
                  <social.icon className="size-4" />
                </Button>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <nav key={column.title} className="flex flex-col gap-3" aria-label={column.title}>
              <h3 className="font-heading text-sm font-semibold text-foreground">
                {column.title}
              </h3>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            © 2026 Islam Channel. All rights reserved.
          </p>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" size="sm" className="rounded-lg" />
                }
              >
                {locale.label}
                <ChevronDown className="size-4 text-muted-foreground" data-icon="inline-start" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-lg">
                {locales.map((item) => (
                  <DropdownMenuItem
                    key={item.code}
                    onClick={() => setLocale(item)}
                    className={cn(
                      "rounded-lg",
                      item.code === locale.code && "font-medium text-foreground"
                    )}
                  >
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </footer>
    </section>
  )
}

type MarkProps = React.ComponentProps<"svg"> & { size?: number | string }

function YoutubeMark({ size = 24, ...props }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M21.582 6.186a2.506 2.506 0 0 0-1.768-1.768C18.254 4 12 4 12 4s-6.254 0-7.814.418A2.506 2.506 0 0 0 2.418 6.186C2 7.746 2 12 2 12s0 4.254.418 5.814a2.506 2.506 0 0 0 1.768 1.768C5.746 20 12 20 12 20s6.254 0 7.814-.418a2.506 2.506 0 0 0 1.768-1.768C22 16.254 22 12 22 12s0-4.254-.418-5.814ZM10 15.464V8.536L16 12l-6 3.464Z" />
    </svg>
  )
}

function LinkedinBoxMark({ size = 24, ...props }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M18.3362 18.339H15.6707V14.1622C15.6707 13.1662 15.6505 11.8845 14.2817 11.8845C12.892 11.8845 12.6797 12.9683 12.6797 14.0887V18.339H10.0142V9.75H12.5747V10.9207H12.6092C12.967 10.2457 13.837 9.53325 15.1367 9.53325C17.8375 9.53325 18.337 11.3108 18.337 13.6245V18.339H18.3362ZM7.00373 8.57475C6.14573 8.57475 5.45648 7.88025 5.45648 7.026C5.45648 6.1725 6.14648 5.47875 7.00373 5.47875C7.85873 5.47875 8.55173 6.1725 8.55173 7.026C8.55173 7.88025 7.85798 8.57475 7.00373 8.57475ZM8.34023 18.339H5.66723V9.75H8.34023V18.339ZM19.6697 3H4.32923C3.59498 3 3.00098 3.5805 3.00098 4.29675V19.7033C3.00098 20.4202 3.59498 21 4.32923 21H19.6675C20.401 21 21.001 20.4202 21.001 19.7033V4.29675C21.001 3.5805 20.401 3 19.6675 3H19.6697Z" />
    </svg>
  )
}

function XOutlineMark({ size = 24, ...props }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M10.4883 14.651L15.25 21H22.25L14.3917 10.5223L20.9308 3H18.2808L13.1643 8.88578L8.75 3H1.75L9.26086 13.0145L2.31915 21H4.96917L10.4883 14.651ZM16.25 19L5.75 5H7.75L18.25 19H16.25Z" />
    </svg>
  )
}
