import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Select, Popconfirm, Tag, App } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../../services/api';

const ListesDiffusionPage = () => {
  const { message: messageApi } = App.useApp();
  const [data, setData] = useState([]);
  const [destinataires, setDestinataires] = useState([]);
  const [evenements, setEvenements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchEvenements();
    fetchDestinataires();
    fetchListes();
  }, []);

  const fetchEvenements = async () => {
    try {
      const resp = await api.get('/evenements');
      setEvenements(resp.data);
    } catch (err) {}
  };

  const fetchDestinataires = async () => {
    try {
      const resp = await api.get('/destinataires');
      setDestinataires(resp.data);
    } catch (err) {}
  };

  const fetchListes = async () => {
    setLoading(true);
    try {
      const resp = await api.get('/listes-diffusion');
      setData(resp.data);
    } catch (err) {
      messageApi.error("Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    const dIds = record.destinataires ? record.destinataires.map(d => d.id) : [];
    form.setFieldsValue({
      evenement_id: record.evenement_id,
      type_operation: record.type_operation,
      destinataireIds: dIds
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/listes-diffusion/${id}`);
      messageApi.success("Liste supprimée");
      fetchListes();
    } catch (err) {
      messageApi.error("Erreur lors de la suppression");
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingItem) {
        await api.put(`/listes-diffusion/${editingItem.id}`, values);
        messageApi.success("Liste mise à jour");
      } else {
        await api.post('/listes-diffusion', values);
        messageApi.success("Liste créée");
      }
      setIsModalOpen(false);
      fetchListes();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { title: 'Événement', dataIndex: ['evenement', 'nom'], key: 'evenement' },
    { title: 'Type Opération', dataIndex: 'type_operation', key: 'type' },
    { 
      title: 'Destinataires', 
      key: 'dest',
      render: (_, record) => (
        <Space wrap>
          {record.destinataires && record.destinataires.map(d => (
            <Tag key={d.id}>{d.nom}</Tag>
          ))}
        </Space>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Popconfirm title="Supprimer ?" onConfirm={() => handleDelete(record.id)}>
            <Button type="primary" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>Listes de Diffusion</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Ajouter</Button>
      </div>
      
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} />

      <Modal
        title={editingItem ? "Modifier la Liste" : "Ajouter une Liste"}
        open={isModalOpen}
        onOk={handleModalOk}
        onCancel={() => setIsModalOpen(false)}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="evenement_id" label="Événement" rules={[{ required: true }]}>
            <Select options={evenements.map(e => ({ label: e.nom, value: e.id }))} showSearch optionFilterProp="label" />
          </Form.Item>
          <Form.Item name="type_operation" label="Type d'Opération (Libre)">
            <Select options={[
              { label: 'AVIS DE MISE EN PAIEMENT', value: 'AVIS DE MISE EN PAIEMENT' },
              { label: 'RETRAIT DE LA COTE', value: 'RETRAIT DE LA COTE' },
              { label: 'TRANSFERT DE COMPARTIMENT', value: 'TRANSFERT DE COMPARTIMENT' },
              { label: 'GENERAL', value: 'GENERAL' }
            ]} />
          </Form.Item>
          <Form.Item name="destinataireIds" label="Destinataires" rules={[{ required: true }]}>
            <Select 
              mode="multiple" 
              options={destinataires.map(d => ({ label: `${d.nom} (${d.organisation})`, value: d.id }))}
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ListesDiffusionPage;
