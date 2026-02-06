// components/Navbar.tsx
import React from 'react'
import {
  Box,
  Flex,
  Button,
  useColorMode,
  useColorModeValue,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  Avatar,
  Text,
  HStack,
  useToast,
} from '@chakra-ui/react'
import { MoonIcon, SunIcon, HamburgerIcon } from '@chakra-ui/icons'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { authService } from '../services/api'

export const Navbar: React.FC = () => {
  const { colorMode, toggleColorMode } = useColorMode()
  const navigate = useNavigate()
  const toast = useToast()

  const user = authService.getCurrentUser()
  const isAuthenticated = authService.isAuthenticated()

  const handleLogout = async () => {
    try {
      await authService.logout()
      toast({
        title: 'Logout realizado',
        description: 'Até logo!',
        status: 'success',
        duration: 3000,
        isClosable: true,
      })
      navigate('/login')
    } catch (error) {
      console.error('Erro ao fazer logout:', error)
    }
  }

  const bg = useColorModeValue('white', 'gray.800')
  const border = useColorModeValue('gray.200', 'gray.700')
  const brand = useColorModeValue('brand.500', 'brand.300')

  return (
    <Box
      bg={bg}
      borderBottom="1px"
      borderColor={border}
      position="sticky"
      top={0}
      zIndex={10}
      boxShadow="sm"
      w="full"
    >
      {/* Alinha com o Container do App: padding horizontal igual */}
      <Flex
        h={{ base: 14, md: 16 }}
        align="center"
        justify="space-between"
        px={{ base: 4, md: 6 }}
        maxW="6xl"
        mx="auto"
        gap={3}
      >
        {/* Logo */}
        <Box
          as={RouterLink}
          to="/"
          fontWeight="bold"
          fontSize={{ base: 'md', md: 'xl' }}
          color={brand}
          _hover={{ textDecoration: 'none', color: 'brand.600' }}
          whiteSpace="nowrap"
        >
          🛍️ Gerenciamento
        </Box>

        {/* Desktop Navigation */}
        <HStack spacing={2} display={{ base: 'none', md: 'flex' }}>
          <Button as={RouterLink} to="/" variant="ghost" colorScheme="brand">
            Home
          </Button>
          <Button as={RouterLink} to="/produtos" variant="ghost" colorScheme="brand">
            Produtos
          </Button>
          <Button as={RouterLink} to="/pedidos" variant="ghost" colorScheme="brand">
            Pedidos
          </Button>
        </HStack>

        {/* Right side */}
        <Flex align="center" gap={{ base: 1, md: 2 }} minW={0}>
          <IconButton
            aria-label="Toggle dark mode"
            icon={colorMode === 'light' ? <MoonIcon /> : <SunIcon />}
            onClick={toggleColorMode}
            variant="ghost"
          />

          {/* User menu (auth) */}
          {isAuthenticated ? (
            <Menu>
              <MenuButton
                as={Button}
                rounded="full"
                variant="ghost"
                px={2}
                minW={0}
              >
                <HStack spacing={2} minW={0}>
                  <Avatar size="sm" name={user?.username} bg="brand.500" />
                  <Text
                    display={{ base: 'none', md: 'block' }}
                    fontSize="sm"
                    maxW="160px"
                    isTruncated
                  >
                    {user?.username}
                  </Text>
                </HStack>
              </MenuButton>
              <MenuList>
                <MenuItem isDisabled>
                  <Text fontSize="sm" fontWeight="bold" isTruncated maxW="260px">
                    {user?.email || user?.username}
                  </Text>
                </MenuItem>
                <MenuDivider />
                <MenuItem as={RouterLink} to="/">🏠 Home</MenuItem>
                <MenuItem as={RouterLink} to="/produtos">📦 Produtos</MenuItem>
                <MenuItem as={RouterLink} to="/pedidos">🛒 Pedidos</MenuItem>
                <MenuDivider />
                <MenuItem onClick={handleLogout} color="red.500">🚪 Sair</MenuItem>
              </MenuList>
            </Menu>
          ) : (
            <Button as={RouterLink} to="/login" colorScheme="brand" size="sm">
              Entrar
            </Button>
          )}

          {/* Mobile menu */}
          <Menu>
            <MenuButton
              as={IconButton}
              icon={<HamburgerIcon />}
              variant="ghost"
              display={{ base: 'flex', md: 'none' }}
              aria-label="Menu"
            />
            <MenuList>
              <MenuItem as={RouterLink} to="/">🏠 Home</MenuItem>
              <MenuItem as={RouterLink} to="/produtos">📦 Produtos</MenuItem>
              <MenuItem as={RouterLink} to="/pedidos">🛒 Pedidos</MenuItem>

              {/* Opcional: se autenticado, adiciona sair no menu mobile também (só UI) */}
              {isAuthenticated && (
                <>
                  <MenuDivider />
                  <MenuItem onClick={handleLogout} color="red.500">
                    🚪 Sair
                  </MenuItem>
                </>
              )}
            </MenuList>
          </Menu>
        </Flex>
      </Flex>
    </Box>
  )
}
