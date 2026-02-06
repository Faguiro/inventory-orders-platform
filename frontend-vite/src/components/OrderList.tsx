import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Text,
  Spinner,
  Flex,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useToast,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Stack,
  Divider,
} from '@chakra-ui/react';
import { ChevronDownIcon, ViewIcon } from '@chakra-ui/icons';
import { pedidoService } from '../services/api';
import type { Pedido } from '../types';
import { formatPrice, formatDate } from '../types';

const OrderList: React.FC = () => {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const statusOptions = useMemo(
    () => [
      { value: 'pendente', label: 'Pendente' },
      { value: 'processando', label: 'Processando' },
      { value: 'enviado', label: 'Enviado' },
      { value: 'entregue', label: 'Entregue' },
      { value: 'cancelado', label: 'Cancelado' },
    ] as const,
    []
  );

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await pedidoService.getAll();
      const data = response.data.results || (response.data as any) || [];
      setPedidos(Array.isArray(data) ? data : []);
    } catch (error: any) {
      toast({
        title: 'Erro ao carregar pedidos',
        description: error.response?.data?.detail || 'Erro de conexão',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (id: number, novoStatus: Pedido['status']) => {
    try {
      await pedidoService.updateStatus(id, novoStatus);
      toast({ title: 'Status atualizado', status: 'success', duration: 2500 });
      loadOrders();
    } catch (error: any) {
      toast({
        title: 'Erro ao atualizar status',
        description: error.response?.data?.detail || 'Erro de conexão',
        status: 'error',
        duration: 5000,
      });
    }
  };

  // Requer: pedidoService.baixar(id) + backend /pedidos/{id}/baixar/
  const handleBaixarEstoque = async (id: number) => {
    try {
      if (!('baixar' in pedidoService)) {
        throw new Error('pedidoService.baixar não implementado');
      }
      // @ts-expect-error: baixar será adicionado no service
      await pedidoService.baixar(id);
      toast({ title: 'Baixa realizada. Estoque atualizado.', status: 'success', duration: 3000 });
      loadOrders();
    } catch (error: any) {
      toast({
        title: 'Erro ao dar baixa',
        description: error.response?.data?.detail || error.message || 'Erro de conexão',
        status: 'error',
        duration: 5000,
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pendente: 'yellow',
      processando: 'blue',
      enviado: 'purple',
      entregue: 'green',
      cancelado: 'red',
    };
    return <Badge colorScheme={colors[status.toLowerCase()] || 'gray'}>{status.toUpperCase()}</Badge>;
  };

  const getProdutoInfo = (pedido: Pedido) => {
    // Pedido.produto pode ser objeto ou id
    const p: any = (pedido as any).produto;
    if (p && typeof p === 'object') return { nome: p.nome, preco: Number(p.preco ?? 0) };
    return { nome: `Produto #${p ?? pedido.produto_id ?? '?'}`, preco: 0 };
  };

  const calcTotal = (pedido: Pedido) => {
    const { preco } = getProdutoInfo(pedido);
    return preco > 0 ? preco * pedido.quantidade : 0;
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
      {pedidos.length === 0 ? (
        <Alert status="info" borderRadius="md">
          <AlertIcon />
          <Box>
            <AlertTitle>Nenhum pedido encontrado</AlertTitle>
            <AlertDescription>Os pedidos realizados aparecerão aqui.</AlertDescription>
          </Box>
        </Alert>
      ) : (
        <Box overflowX="auto" borderRadius="md" border="1px" borderColor="gray.200">
          <Table variant="simple">
            <Thead bg="gray.50">
              <Tr>
                <Th>ID</Th>
                <Th>Data</Th>
                <Th>Produto</Th>
                <Th isNumeric>Qtd</Th>
                <Th>Total</Th>
                <Th>Status</Th>
                <Th>Estoque</Th>
                <Th>Ações</Th>
              </Tr>
            </Thead>
            <Tbody>
              {pedidos.map((pedido) => {
                const produto = getProdutoInfo(pedido);
                const total = calcTotal(pedido);
                const estoqueMov = (pedido as any).estoque_movimentado === true;

                return (
                  <Tr key={pedido.id}>
                    <Td>#{pedido.id}</Td>
                    <Td>{formatDate((pedido as any).data_pedido)}</Td>
                    <Td>{produto.nome}</Td>
                    <Td isNumeric>{pedido.quantidade}</Td>
                    <Td fontWeight="bold">{total > 0 ? formatPrice(total) : '-'}</Td>
                    <Td>{getStatusBadge(pedido.status)}</Td>
                    <Td>
                      {estoqueMov ? (
                        <Badge colorScheme="green">OK</Badge>
                      ) : (
                        <Badge colorScheme="orange">SEM BAIXA</Badge>
                      )}
                    </Td>
                    <Td>
                      <Flex gap={2} wrap="nowrap">
                        <IconButton
                          aria-label="Ver detalhes"
                          icon={<ViewIcon />}
                          size="sm"
                          onClick={() => {
                            setSelectedPedido(pedido);
                            onOpen();
                          }}
                        />

                        <Button
                          size="sm"
                          colorScheme="purple"
                          onClick={() => handleBaixarEstoque(pedido.id)}
                          isDisabled={pedido.status === 'cancelado' || estoqueMov}
                        >
                          Dar baixa
                        </Button>

                        <Menu>
                          <MenuButton as={Button} size="sm" rightIcon={<ChevronDownIcon />}>
                            Status
                          </MenuButton>
                          <MenuList>
                            {statusOptions.map((opt) => (
                              <MenuItem key={opt.value} onClick={() => handleStatusChange(pedido.id, opt.value)}>
                                {opt.label}
                              </MenuItem>
                            ))}
                          </MenuList>
                        </Menu>
                      </Flex>
                    </Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        </Box>
      )}

      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Detalhes do Pedido #{selectedPedido?.id}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedPedido && (() => {
              const produto = getProdutoInfo(selectedPedido);
              const total = calcTotal(selectedPedido);
              const estoqueMov = (selectedPedido as any).estoque_movimentado === true;
              const baixadoEm = (selectedPedido as any).baixado_em as string | null | undefined;

              return (
                <Stack spacing={4}>
                  <Box>
                    <Text fontWeight="bold">Status:</Text>
                    {getStatusBadge(selectedPedido.status)}
                  </Box>

                  <Divider />

                  <Box>
                    <Text fontWeight="bold">Produto:</Text>
                    <Text>{produto.nome}</Text>
                  </Box>

                  <Box>
                    <Text fontWeight="bold">Quantidade:</Text>
                    <Text>{selectedPedido.quantidade}</Text>
                  </Box>

                  <Box>
                    <Text fontWeight="bold">Total:</Text>
                    <Text>{total > 0 ? formatPrice(total) : '-'}</Text>
                  </Box>

                  <Divider />

                  <Box>
                    <Text fontWeight="bold">Movimentação de estoque:</Text>
                    {estoqueMov ? (
                      <Flex align="center" gap={2}>
                        <Badge colorScheme="green">OK</Badge>
                        {baixadoEm ? <Text fontSize="sm" color="gray.600">em {formatDate(baixadoEm)}</Text> : null}
                      </Flex>
                    ) : (
                      <Badge colorScheme="orange">SEM BAIXA</Badge>
                    )}
                  </Box>
                </Stack>
              );
            })()}
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="brand" onClick={onClose}>
              Fechar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default OrderList;
