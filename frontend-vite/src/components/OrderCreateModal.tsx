import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Select,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Text,
  Box,
  useDisclosure,
  useToast,
  Spinner,
  Flex,
} from '@chakra-ui/react';
import { pedidoService, produtoService } from '../services/api';
import type { Produto } from '../types';
import { formatPrice } from '../types';

type Props = {
  onCreated?: () => void;
};

const OrderCreateModal: React.FC<Props> = ({ onCreated }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loadingProdutos, setLoadingProdutos] = useState(false);
  const [saving, setSaving] = useState(false);

  const [produtoId, setProdutoId] = useState<number | null>(null);
  const [quantidade, setQuantidade] = useState<number>(1);

  const produtoSelecionado = useMemo(() => {
    if (!produtoId) return null;
    return produtos.find((p) => p.id === produtoId) || null;
  }, [produtoId, produtos]);

  const loadProdutos = async () => {
    try {
      setLoadingProdutos(true);
      const resp = await produtoService.getAll();
      const data = resp.data.results || (resp.data as any) || [];
      setProdutos(Array.isArray(data) ? data : []);
    } catch (error: any) {
      toast({
        title: 'Erro ao carregar produtos',
        description: error.response?.data?.detail || 'Erro de conexão',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setLoadingProdutos(false);
    }
  };

  useEffect(() => {
    if (isOpen) loadProdutos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const resetForm = () => {
    setProdutoId(null);
    setQuantidade(1);
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  const handleCreate = async () => {
    if (!produtoId) {
      toast({ title: 'Selecione um produto', status: 'warning', duration: 2500 });
      return;
    }
    if (!Number.isFinite(quantidade) || quantidade <= 0) {
      toast({ title: 'Quantidade inválida', status: 'warning', duration: 2500 });
      return;
    }

    try {
      setSaving(true);

      await pedidoService.create({
        produto_id: produtoId,
        quantidade,
        status: 'pendente',
      });

      toast({ title: 'Pedido criado', status: 'success', duration: 2500 });
      handleClose();
      onCreated?.();
    } catch (error: any) {
      toast({
        title: 'Erro ao criar pedido',
        description: error.response?.data?.detail || 'Verifique os dados e tente novamente',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Button colorScheme="blue" onClick={onOpen}>
        + Novo Pedido
      </Button>

      <Modal isOpen={isOpen} onClose={handleClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Novo Pedido</ModalHeader>
          <ModalCloseButton />

          <ModalBody>
            {loadingProdutos ? (
              <Flex justify="center" align="center" py={10}>
                <Spinner size="lg" />
              </Flex>
            ) : (
              <>
                <FormControl isRequired mb={4}>
                  <FormLabel>Produto</FormLabel>
                  <Select
                    placeholder="Selecione um produto"
                    value={produtoId ?? ''}
                    onChange={(e) => setProdutoId(e.target.value ? Number(e.target.value) : null)}
                  >
                    {produtos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome} — {formatPrice(Number(p.preco))} (Estoque: {p.quantidade})
                      </option>
                    ))}
                  </Select>
                </FormControl>

                <FormControl isRequired mb={4}>
                  <FormLabel>Quantidade</FormLabel>
                  <NumberInput
                    min={1}
                    value={quantidade}
                    onChange={(_, v) => setQuantidade(Number.isFinite(v) ? v : 1)}
                  >
                    <NumberInputField />
                    <NumberInputStepper>
                      <NumberIncrementStepper />
                      <NumberDecrementStepper />
                    </NumberInputStepper>
                  </NumberInput>
                </FormControl>

                {produtoSelecionado && (
                  <Box p={3} borderWidth="1px" borderRadius="md">
                    <Text fontWeight="bold">{produtoSelecionado.nome}</Text>
                    <Text fontSize="sm" color="gray.600">
                      Preço: {formatPrice(Number(produtoSelecionado.preco))}
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      Subtotal estimado: {formatPrice(Number(produtoSelecionado.preco) * quantidade)}
                    </Text>
                  </Box>
                )}
              </>
            )}
          </ModalBody>

          <ModalFooter>
            <Button onClick={handleClose} mr={3} variant="ghost">
              Cancelar
            </Button>
            <Button colorScheme="blue" onClick={handleCreate} isLoading={saving} isDisabled={loadingProdutos}>
              Criar Pedido
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default OrderCreateModal;
