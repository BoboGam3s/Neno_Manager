import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Card } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';

const CodesISOPage = () => {
  const [codes, setCodes] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm();
  
  const evenementId = searchParams.get('evenement_id');

  const fetchEvents = useCallback(async () => {
    try {
      const response = await api.get('/evenements');
      setEvents(response.data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchCodes = useCallback(async () => {
    setLoading(true);
    try {
      const url = evenementId 
        ? `/config/codes-iso?evenement_id=${evenementId}`
        : '/config/codes-iso';
        
      const response = await api.get(url);
      setCodes(response.data);
    } catch (error) {
      message.error('Erreur lors du chargement des codes ISO');
    } finally {
      setLoading(false);
    }
  }, [evenementId]);

  useEffect(() => {
    fetchCodes();
    fetchEvents();
  }, [fetchCodes, fetchEvents]);

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    if (evenementId) {
      form.setFieldsValue({ evenement_id: parseInt(evenementId) });
    }
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/config/codes-iso/${id}`);
      message.success('Code ISO supprimé');
      fetchCodes();
    } catch (error) {
      message.error('Erreur lors de la suppression');
    }
  };

  const onFinish = async (values) => {
    try {
      if (editingItem) {
        await api.put(`/config/codes-iso/${editingItem.id}`, values);
        message.success('Code ISO mis à jour');
      } else {
        await api.post('/config/codes-iso', values);
        message.success('Code ISO créé');
      }
      setIsModalOpen(false);
      fetchCodes();
    } catch (error) {
      message.error('Une erreur est survenue');
    }
  };

  const columns = [
    { 
      title: 'Événement', 
      dataIndex: 'evenement_id', 
      key: 'evenement',
      render: (id) => events.find(e => e.id === id)?.nom || 'Inconnu'
    },
    { title: 'Code', dataIndex: 'code', key: 'code' },
    { title: 'Préfixe', dataIndex: 'prefixe', key: 'prefixe' },
    { title: 'Type', dataIndex: 'type', key: 'type' },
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
        <h2>Codes ISO</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Ajouter un code ISO
        </Button>
      </div>
      
      <Card title={evenementId ? `Filtré par Événement ID: ${evenementId}` : "Tous les codes ISO"}>
        <Table 
          columns={columns} 
          dataSource={codes} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingItem ? "Modifier le code ISO" : "Ajouter un code ISO"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="evenement_id" label="Événement" rules={[{ required: true }]}>
            <Select placeholder="Sélectionnez un événement">
              {events.map(e => (
                <Select.Option key={e.id} value={e.id}>{e.nom}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Select placeholder="Type">
              <Select.Option value="avis">Avis</Select.Option>
              <Select.Option value="annonce">Annonce</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="code" label="Code" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="prefixe" label="Préfixe" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CodesISOPage;
