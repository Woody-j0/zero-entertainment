import Navbar from '../components/Navbar'
import NewsTicker from '../components/NewsTicker'
import Footer from '../components/Footer'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <NewsTicker />
      <Navbar />
      {children}
      <Footer />
    </>
  )
}
