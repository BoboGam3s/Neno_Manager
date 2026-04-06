import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Card } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../../services/api';

const ValeursPage = () => {
  const [valeurs, setValeurs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();

  const fetchValeurs = async () => {
    setLoading(true);
    try {
      const response = await api.get('/config/valeurs');
      setValeurs(response.data);
    } catch (error) {
      message.error('Erreur lors du chargement des valeurs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchValeurs();
  }, []);

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/config/valeurs/${id}`);
      message.success('Valeur supprimée');
      fetchValeurs();
    } catch (error) {
      message.error('Erreur lors de la suppression');
    }
  };

  const onFinish = async (values) => {
    try {
      if (editingItem) {
        await api.put(`/config/valeurs/${editingItem.id}`, values);
        message.success('Valeur mise à jour');
      } else {
        await api.post('/config/valeurs', values);
        message.success('Valeur créée');
      }
      setIsModalOpen(false);
      fetchValeurs();
    } catch (error) {
      message.error(error.response?.data?.message || 'Une erreur est survenue');
    }
  };

  const columns = [
    { title: 'Ticker', dataIndex: 'ticker', key: 'ticker' },
    { title: 'Libellé', dataIndex: 'libelle', key: 'libelle' },
    { title: 'Code', dataIndex: 'code', key: 'code' },
    { title: 'Compartiment', dataIndex: 'compartiment', key: 'compartiment' },
    { title: 'Secteur', dataIndex: 'secteur', key: 'secteur' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Button icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Valeurs Cotées</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Ajouter une valeur
        </Button>
      </div>
      
      <Card>
        <Table 
          columns={columns} 
          dataSource={valeurs} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingItem ? "Modifier la valeur" : "Ajouter une valeur"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="ticker" label="Ticker" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="libelle" label="Libellé" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label="Code (ISIN/Autre)" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="compartiment" label="Compartiment">
            <Select placeholder="Sélectionnez un compartiment">
              <Select.Option value="Principal A">Principal A</Select.Option>
              <Select.Option value="Principal B">Principal B</Select.Option>
              <Select.Option value="Alternative">Alternative</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="mode_cotation" label="Mode de cotation">
            <Select placeholder="Sélectionnez un mode">
              <Select.Option value="Continu">Continu</Select.Option>
              <Select.Option value="Fixing">Fixing</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="secteur" label="Secteur">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ValeursPage;
