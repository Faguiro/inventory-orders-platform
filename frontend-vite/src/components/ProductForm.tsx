import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  useDisclosure,
  useToast,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
} from '@chakra-ui/react';
import type { Produto } from '../types';
import { produtoService } from '../services/api';

interface ProductFormProps {
  produto?: Produto | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ produto, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    preco: 0,
    quantidade: 0,
  });
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();

  useEffect(() => {
    if (produto) {
      setFormData({
        nome: produto.nome,
        descricao: produto.descricao || '',
        preco: typeof produto.preco === 'string' ? parseFloat(produto.preco) : produto.preco,
        quantidade: produto.quantidade,
      });
      onOpen();
    }
  }, [produto, onOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNumberChange = (name: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [name]: parseFloat(value as string) || 0 }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (produto) {
        await produtoService.update(produto.id, formData);
        toast({
          title: 'Produto atualizado!',
          status: 'success',
          duration: 2000,
        });
      } else {
        await produtoService.create(formData);
        toast({
          title: 'Produto criado!',
          status: 'success',
          duration: 2000,
        });
      }
      onSuccess();
      onClose();
      setFormData({ nome: '', descricao: '', preco: 0, quantidade: 0 });
    } catch (error) {
      toast({
        title: 'Erro ao salvar produto',
        description: 'Verifique os dados e tente novamente',
        status: 'error',
        duration: 3000,        
      });
      console.log(`Erro ao salvar produto: ${error}`)
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
    onCancel();
    setFormData({ nome: '', descricao: '', preco: 0, quantidade: 0 });
  };

  return (
    <>
      <Button onClick={onOpen} colorScheme="blue" mb={4}>
        + Novo Produto
      </Button>

      <Modal isOpen={isOpen || !!produto} onClose={handleClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            {produto ? 'Editar Produto' : 'Novo Produto'}
          </ModalHeader>
          <ModalCloseButton />
          
          <ModalBody pb={6}>
            <FormControl isRequired mb={4}>
              <FormLabel>Nome</FormLabel>
              <Input
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                placeholder="Nome do produto"
              />
            </FormControl>

            <FormControl mb={4}>
              <FormLabel>Descrição</FormLabel>
              <Textarea
                name="descricao"
                value={formData.descricao}
                onChange={handleChange}
                placeholder="Descrição do produto"
                rows={3}
              />
            </FormControl>

            <FormControl isRequired mb={4}>
              <FormLabel>Preço (R$)</FormLabel>
              <NumberInput
                value={formData.preco}
                onChange={(value) => handleNumberChange('preco', value)}
                min={0}
                step={0.01}
                precision={2}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Quantidade em Estoque</FormLabel>
              <NumberInput
                value={formData.quantidade}
                onChange={(value) => handleNumberChange('quantidade', value)}
                min={0}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button onClick={handleClose} mr={3}>
              Cancelar
            </Button>
            <Button
              colorScheme="blue"
              isLoading={loading}
              onClick={handleSubmit}
            >
              {produto ? 'Atualizar' : 'Salvar'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default ProductForm;
