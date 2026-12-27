import { profile } from '../data/profile'
export default function Footer() {
  return <footer className="border-t border-line py-8 text-center text-sm text-mute">© {new Date().getFullYear()} {profile.name}. Built with React, Motion and GSAP.</footer>
}
