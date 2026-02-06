// components/ProductList.tsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  IconButton,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  useToast,
  Spinner,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  HStack,
  Badge,
  Text,
  InputGroup,
  InputLeftElement,
  Flex,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
} from '@chakra-ui/react';
import { EditIcon, DeleteIcon, AddIcon, SearchIcon } from '@chakra-ui/icons';
import { produtoService } from '../services/api';
import type { Produto, ProdutoCreate } from '../types';
import { formatPrice } from '../types';

const ProductList: React.FC = () => {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduto, setSelectedProduto] = useState<Produto | null>(null);
  const [formData, setFormData] = useState<ProdutoCreate>({
    nome: '',
    descricao: '',
    preco: 0,
    quantidade: 0,
  });
  
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { 
    isOpen: isDeleteOpen, 
    onOpen: onDeleteOpen, 
    onClose: onDeleteClose 
  } = useDisclosure();
  const toast = useToast();

  // Carregar produtos
  const loadProducts = async () => {
    try {
      setLoading(true);
      console.log('🔄 Carregando produtos...');
      
      const response = await produtoService.getAll();
      console.log('✅ Produtos recebidos:', response.data);
      
      const produtosData = response.data.results || response.data || [];
      setProdutos(produtosData);
      
      console.log(`✅ ${produtosData.length} produtos carregados`);
    } catch (error: any) {
      console.error('❌ Erro ao carregar produtos:', error);
      
      toast({
        title: 'Erro ao carregar produtos',
        description: error.response?.data?.detail || 'Erro ao buscar produtos',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filtrar produtos pela busca
  const filteredProdutos = produtos.filter(produto =>
    produto.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    produto.descricao?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Abrir modal para criar
  const handleCreate = () => {
    setSelectedProduto(null);
    setFormData({
      nome: '',
      descricao: '',
      preco: 0,
      quantidade: 0,
    });
    onOpen();
  };

  // Abrir modal para editar
  const handleEdit = (produto: Produto) => {
    setSelectedProduto(produto);
    setFormData({
      nome: produto.nome,
      descricao: produto.descricao,
      preco: produto.preco,
      quantidade: produto.quantidade,
    });
    onOpen();
  };

  // Confirmar deleção
  const handleDeleteClick = (produto: Produto) => {
    setSelectedProduto(produto);
    onDeleteOpen();
  };

  // Salvar (criar ou editar)
  const handleSave = async () => {
    try {
      if (selectedProduto) {
        // Editar
        await produtoService.update(selectedProduto.id, formData);
        toast({
          title: 'Produto atualizado',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      } else {
        // Criar
        await produtoService.create(formData);
        toast({
          title: 'Produto criado',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      }
      
      onClose();
      loadProducts();
    } catch (error: any) {
      console.error('Erro ao salvar produto:', error);
      toast({
        title: 'Erro ao salvar',
        description: error.response?.data?.detail || 'Erro ao salvar produto',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // Deletar
  const handleDelete = async () => {
    if (!selectedProduto) return;

    try {
      await produtoService.delete(selectedProduto.id);
      toast({
        title: 'Produto excluído',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      
      onDeleteClose();
      loadProducts();
    } catch (error: any) {
      console.error('Erro ao deletar produto:', error);
      toast({
        title: 'Erro ao excluir',
        description: error.response?.data?.detail || 'Erro ao excluir produto',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  if (loading) {
    return (
      <Flex justify="center" align="center" h="200px">
        <Spinner size="xl" color="brand.500" />
      </Flex>
    );
  }

  return (
    <Box>
      {/* Barra de ações */}
      <Flex mb={4} gap={4} direction={{ base: 'column', md: 'row' }}>
        <InputGroup maxW={{ base: '100%', md: '400px' }}>
          <InputLeftElement>
            <SearchIcon color="gray.400" />
          </InputLeftElement>
          <Input
            placeholder="Buscar produtos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </InputGroup>
        
        <Button
          leftIcon={<AddIcon />}
          colorScheme="brand"
          onClick={handleCreate}
          ml={{ base: 0, md: 'auto' }}
        >
          Novo Produto
        </Button>
      </Flex>

      {/* Lista de produtos */}
      {filteredProdutos.length === 0 ? (
        <Alert status="info" borderRadius="md">
          <AlertIcon />
          <Box>
            <AlertTitle>Nenhum produto encontrado</AlertTitle>
            <AlertDescription>
              {searchTerm 
                ? 'Tente buscar por outro termo' 
                : 'Clique em "Novo Produto" para começar'}
            </AlertDescription>
          </Box>
        </Alert>
      ) : (
        <Box overflowX="auto" borderRadius="md" border="1px" borderColor="gray.200">
          <Table variant="simple">
            <Thead bg="gray.50">
              <Tr>
                <Th>Produto</Th>
                <Th>Descrição</Th>
                <Th isNumeric>Preço</Th>
                <Th isNumeric>Estoque</Th>
                <Th>Status</Th>
                <Th>Ações</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filteredProdutos.map((produto) => (
                <Tr key={produto.id} _hover={{ bg: "blackAlpha.500" }}>
                  <Td>
                    <Text fontWeight="medium">{produto.nome}</Text>
                    <Text fontSize="xs" color="gray.500">
                      ID: {produto.id}
                    </Text>
                  </Td>
                  <Td maxW="300px">
                    <Text noOfLines={2} fontSize="sm">
                      {produto.descricao || '—'}
                    </Text>
                  </Td>
                  <Td isNumeric fontWeight="medium">
                    {formatPrice(produto.preco)}
                  </Td>
                  <Td isNumeric>
                    <Badge
                      colorScheme={produto.quantidade > 10 ? 'green' : produto.quantidade > 0 ? 'yellow' : 'red'}
                    >
                      {produto.quantidade} un
                    </Badge>
                  </Td>
                  <Td>
                    <Badge colorScheme={produto.quantidade > 0 ? 'green' : 'red'}>
                      {produto.quantidade > 0 ? 'Disponível' : 'Esgotado'}
                    </Badge>
                  </Td>
                  <Td>
                    <HStack spacing={2}>
                      <IconButton
                        aria-label="Editar"
                        icon={<EditIcon />}
                        size="sm"
                        colorScheme="blue"
                        variant="ghost"
                        onClick={() => handleEdit(produto)}
                      />
                      <IconButton
                        aria-label="Excluir"
                        icon={<DeleteIcon />}
                        size="sm"
                        colorScheme="red"
                        variant="ghost"
                        onClick={() => handleDeleteClick(produto)}
                      />
                    </HStack>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      )}

      {/* Modal de Criar/Editar */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            {selectedProduto ? 'Editar Produto' : 'Novo Produto'}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb={4} isRequired>
              <FormLabel>Nome</FormLabel>
              <Input
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Nome do produto"
              />
            </FormControl>

            <FormControl mb={4}>
              <FormLabel>Descrição</FormLabel>
              <Textarea
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Descrição do produto"
                rows={3}
              />
            </FormControl>

            <FormControl mb={4} isRequired>
              <FormLabel>Preço (R$)</FormLabel>
              <NumberInput
                min={0}
                precision={2}
                value={formData.preco}
                onChange={(_, value) => setFormData({ ...formData, preco: value || 0 })}
              >
                <NumberInputField placeholder="0.00" />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>

            <FormControl mb={4} isRequired>
              <FormLabel>Quantidade em Estoque</FormLabel>
              <NumberInput
                min={0}
                value={formData.quantidade}
                onChange={(_, value) => setFormData({ ...formData, quantidade: value || 0 })}
              >
                <NumberInputField placeholder="0" />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancelar
            </Button>
            <Button 
              colorScheme="brand" 
              onClick={handleSave}
              isDisabled={!formData.nome || formData.preco <= 0}
            >
              Salvar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal de Confirmação de Deleção */}
      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Confirmar Exclusão</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            Tem certeza que deseja excluir o produto{' '}
            <Text as="span" fontWeight="bold">
              {selectedProduto?.nome}
            </Text>
            ?
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onDeleteClose}>
              Cancelar
            </Button>
            <Button colorScheme="red" onClick={handleDelete}>
              Excluir
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ProductList;
