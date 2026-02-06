import React from 'react'
import {
  Heading,
  Box,
  Text,
} from '@chakra-ui/react'
import ProductList from '../components/ProductList'

const Products: React.FC = () => {
  return (
    <Box w="full">
      <Box mb={{ base: 4, md: 6 }}>
        <Heading as="h1" size={{ base: 'lg', md: 'xl' }} mb={2}>
          📦 Gerenciamento de Produtos
        </Heading>
        <Text fontSize={{ base: 'sm', md: 'md' }} color="gray.600">
          Cadastre, edite e visualize seus produtos
        </Text>
      </Box>

      <Box w="full" minW={0}>
        <ProductList />
      </Box>
    </Box>
  )
}

export default Products
