import React from 'react'
import {
  Box,
  Heading,
  Text,
  SimpleGrid,
  Card,
  CardBody,
  Stack,
} from '@chakra-ui/react'
import { useNavigate } from 'react-router-dom'

const Home: React.FC = () => {
  const navigate = useNavigate()

  return (
    <Box w="full">
      <Box textAlign="center" mb={{ base: 8, md: 10 }}>
        <Heading as="h1" size={{ base: "xl", md: "2xl" }} mb={3}>
          🛍️ Sistema de Gerenciamento
        </Heading>
        <Text fontSize={{ base: "md", md: "xl" }} color="gray.600">
          Gerencie produtos, pedidos e estoque de forma simples
        </Text>
      </Box>

      <SimpleGrid columns={{ base: 1, md: 3 }} gap={6} mb={10}>
        <Card
          cursor="pointer"
          onClick={() => navigate('/produtos')}
          _hover={{ transform: 'translateY(-4px)', shadow: 'lg' }}
          transition="all 0.2s"
          h="full"
        >
          <CardBody>
            <Stack spacing={3} textAlign="center">
              <Heading size="lg" color="blue.500">Produtos</Heading>
              <Text fontSize="xl" fontWeight="bold">Gerencie</Text>
              <Text color="gray.600">Cadastro e estoque</Text>
            </Stack>
          </CardBody>
        </Card>

        <Card
          cursor="pointer"
          onClick={() => navigate('/pedidos')}
          _hover={{ transform: 'translateY(-4px)', shadow: 'lg' }}
          transition="all 0.2s"
          h="full"
        >
          <CardBody>
            <Stack spacing={3} textAlign="center">
              <Heading size="lg" color="green.500">Pedidos</Heading>
              <Text fontSize="xl" fontWeight="bold">Acompanhe</Text>
              <Text color="gray.600">Status e histórico</Text>
            </Stack>
          </CardBody>
        </Card>

        <Card
          cursor="pointer"
          onClick={() => navigate('/login')}
          _hover={{ transform: 'translateY(-4px)', shadow: 'lg' }}
          transition="all 0.2s"
          h="full"
        >
          <CardBody>
            <Stack spacing={3} textAlign="center">
              <Heading size="lg" color="purple.500">Admin</Heading>
              <Text fontSize="xl" fontWeight="bold">Controle</Text>
              <Text color="gray.600">Acesso administrativo</Text>
            </Stack>
          </CardBody>
        </Card>
      </SimpleGrid>

      <Box  p={{ base: 4, md: 6 }} borderRadius="lg">
        <Heading size="md" mb={4}>Como usar:</Heading>
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
          <Box>
            <Text fontWeight="medium">📦 Produtos</Text>
            <Text>Cadastre produtos, controle estoque e preços</Text>
          </Box>
          <Box>
            <Text fontWeight="medium">🛒 Pedidos</Text>
            <Text>Acompanhe pedidos e atualize status</Text>
          </Box>
        </SimpleGrid>
      </Box>
    </Box>
  )
}

export default Home
