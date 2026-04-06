import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, DatePicker, message, Card, Switch, Input } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../../services/api';
import dayjs from 'dayjs';

const JoursFeriesPage = () => {
  const [jours, setJours] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();

  const fetchJours = async () => {
    setLoading(true);
    try {
      const response = await api.get('/config/jours-feries');
      setJours(response.data);
    } catch (error) {
      message.error('Erreur lors du chargement des jours fériés');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJours();
  }, []);

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue({
      ...record,
      date: record.date ? dayjs(record.date) : null
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/config/jours-feries/${id}`);
      message.success('Jour férié supprimé');
      fetchJours();
    } catch (error) {
      message.error('Erreur lors de la suppression');
    }
  };

  const onFinish = async (values) => {
    try {
      const payload = {
        ...values,
        date: values.date ? values.date.format('YYYY-MM-DD') : null
      };

      if (editingItem) {
        await api.put(`/config/jours-feries/${editingItem.id}`, payload);
        message.success('Jour férié mis à jour');
      } else {
        await api.post('/config/jours-feries', payload);
        message.success('Jour férié créé');
      }
      setIsModalOpen(false);
      fetchJours();
    } catch (error) {
      message.error(error.response?.data?.message || 'Une erreur est survenue');
    }
  };

  const columns = [
    { 
      title: 'Date', 
      dataIndex: 'date', 
      key: 'date', 
      render: (val) => val ? dayjs(val).format('DD/MM/YYYY') : '-',
      sorter: (a, b) => dayjs(a.date).unix() - dayjs(b.date).unix()
    },
    { title: 'Libellé', dataIndex: 'libelle', key: 'libelle' },
    { 
      title: 'Jour de doute', 
      dataIndex: 'is_jour_doute', 
      key: 'is_jour_doute',
      render: (val) => val ? 'Oui' : 'Non'
    },
    { 
      title: 'Confirmé', 
      dataIndex: 'confirmed', 
      key: 'confirmed',
      render: (val) => val ? 'Oui' : 'Acc'
    },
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
        <h2>Jours Fériés</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Ajouter
        </Button>
      </div>
      
      <Card>
        <Table 
          columns={columns} 
          dataSource={jours} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingItem ? "Modifier" : "Ajouter"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ is_jour_doute: false, confirmed: true }}>
          <Form.Item name="date" label="Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="libelle" label="Libellé" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="is_jour_doute" label="Doute" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="confirmed" label="Confirmé" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default JoursFeriesPage;
