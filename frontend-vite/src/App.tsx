import { Routes, Route } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import Home from './pages/Home'
import Products from './pages/Products'
import Orders from './pages/Orders'
import Login from './pages/Login'
import { Container, Box } from '@chakra-ui/react'

function App() {
  return (
    <Container  maxW="6xl" px={{ base: 4, md: 6 }} py={{ base: 4, md: 6 }}>
      <Navbar />
      <Box mt={{ base: 4, md: 6 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/produtos" element={<Products />} />
          <Route path="/pedidos" element={<Orders />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </Box>
    </Container>
  )
}

export default App
