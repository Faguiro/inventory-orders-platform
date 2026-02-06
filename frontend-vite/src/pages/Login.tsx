// Login.tsx
import React, { useState } from 'react'
import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Button,
  Heading,
  Text,
  useToast,
  InputGroup,
  InputRightElement,
  IconButton,
  Flex,
  Card,
  CardBody,
  Stack,
  Divider,
  Link as ChakraLink,
  Icon,
} from '@chakra-ui/react'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { authService } from '../services/api'

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({ username: '', password: '' })

  const toast = useToast()
  const navigate = useNavigate()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      console.log('📤 Tentando login com:', formData.username)
      const response = await authService.login(formData.username, formData.password)

      console.log('✅ Login response:', response)
      console.log('✅ Token recebido:', response.token)
      console.log('✅ Token salvo no localStorage:', localStorage.getItem('token'))

      toast({
        title: 'Login realizado!',
        description: 'Bem-vindo ao sistema',
        status: 'success',
        duration: 3000,
        isClosable: true,
      })

      setTimeout(() => {
        navigate('/')
      }, 1000)
    } catch (error: any) {
      console.error('❌ Erro no login:', error)

      let errorMessage = 'Credenciais inválidas'

      if (error.response?.status === 400) {
        errorMessage = 'Usuário ou senha incorretos'
        if (error.response.data?.non_field_errors) {
          errorMessage = error.response.data.non_field_errors[0]
        }
      } else if (error.response?.status === 403) {
        errorMessage = 'Conta desativada'
      } else if (!error.response) {
        errorMessage = 'Erro de conexão com o servidor'
      }

      toast({
        title: 'Erro no login',
        description: errorMessage,
        status: 'error',
        duration: 5000,
        isClosable: true,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Flex
      w="full"
      minH={{ base: 'calc(100vh - 80px)', md: 'calc(100vh - 96px)' }}
      align="center"
      justify="center"
      py={{ base: 6, md: 10 }}
    >
      <Box w="full" maxW="520px" px={{ base: 0, md: 0 }}>
        <Card w="full" shadow="lg" borderRadius="xl">
          <CardBody p={{ base: 6, md: 8 }}>
            <Box textAlign="center" mb={{ base: 6, md: 8 }}>
              <Heading size={{ base: 'lg', md: 'xl' }} color="brand.500" mb={2}>
                🔐 Entrar no Sistema
              </Heading>
              <Text color="gray.600" fontSize={{ base: 'sm', md: 'md' }}>
                Acesse sua conta para gerenciar produtos e pedidos
              </Text>
            </Box>

            <form onSubmit={handleSubmit}>
              <Stack spacing={{ base: 4, md: 6 }}>
                <FormControl>
                  <FormLabel>Usuário</FormLabel>
                  <Input
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Digite seu usuário"
                    type="text"
                    size="lg"
                    required
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Senha</FormLabel>
                  <InputGroup size="lg">
                    <Input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Digite sua senha"
                      required
                      pr="3rem" // espaço pro ícone não colidir com texto
                    />
                    <InputRightElement h="full" width="3rem">
                      <IconButton
                        aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                        icon={showPassword ? <Icon as={FaEyeSlash} /> : <Icon as={FaEye} />}
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowPassword(!showPassword)}
                      />
                    </InputRightElement>
                  </InputGroup>
                </FormControl>

                <Button
                  type="submit"
                  colorScheme="brand"
                  size="lg"
                  width="full"
                  isLoading={loading}
                  loadingText="Entrando..."
                >
                  Entrar
                </Button>
              </Stack>
            </form>

            <Divider my={{ base: 5, md: 6 }} />

            <Text textAlign="center" color="gray.600" fontSize={{ base: 'sm', md: 'md' }}>
              <ChakraLink as={RouterLink} to="/" color="brand.500">
                Voltar para Home
              </ChakraLink>
            </Text>
          </CardBody>
        </Card>
      </Box>
    </Flex>
  )
}

export default Login
