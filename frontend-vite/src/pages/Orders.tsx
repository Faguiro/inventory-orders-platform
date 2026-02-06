// pages/Orders.tsx
import React, { useState } from 'react'
import {
  Heading,
  Box,
  Text,
  Flex,
  Button,
  useColorModeValue,
} from '@chakra-ui/react'
import { ArrowBackIcon } from '@chakra-ui/icons'
import { Link as RouterLink } from 'react-router-dom'

import OrderList from '../components/OrderList'
import OrderCreateModal from '../components/OrderCreateModal'

const Orders: React.FC = () => {
  const bgColor = useColorModeValue('white', 'gray.800')
  const borderColor = useColorModeValue('gray.200', 'gray.700')

  const [reloadKey, setReloadKey] = useState(0)

  return (
    <Box w="full">
      <Box
        mb={{ base: 4, md: 6 }}
        bg={bgColor}
        p={{ base: 4, md: 6 }}
        borderRadius="lg"
        shadow="sm"
        border="1px"
        borderColor={borderColor}
      >
        <Flex
          justify="space-between"
          align={{ base: 'flex-start', md: 'center' }}
          direction={{ base: 'column', md: 'row' }}
          gap={{ base: 3, md: 4 }}
        >
          <Box minW={0}>
            <Heading as="h1" size={{ base: 'lg', md: 'xl' }} mb={2}>
              🛒 Gerenciamento de Pedidos
            </Heading>
            <Text fontSize={{ base: 'sm', md: 'md' }} color="gray.600">
              Acompanhe e gerencie todos os seus pedidos
            </Text>
          </Box>

          <Flex
            gap={2}
            align="center"
            w={{ base: 'full', md: 'auto' }}
            justify={{ base: 'flex-start', md: 'flex-end' }}
            wrap="wrap"
          >
            <OrderCreateModal onCreated={() => setReloadKey((k) => k + 1)} />

            <Button
              as={RouterLink}
              to="/"
              leftIcon={<ArrowBackIcon />}
              variant="ghost"
              w={{ base: 'full', sm: 'auto' }}
            >
              Voltar
            </Button>
          </Flex>
        </Flex>
      </Box>

      <Box w="full" minW={0}>
        <OrderList key={reloadKey} />
      </Box>
    </Box>
  )
}

export default Orders
