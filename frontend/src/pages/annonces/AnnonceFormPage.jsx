import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, DatePicker, Select, Card, Checkbox, 
  Space, Divider, message, Spin, Row, Col 
} from 'antd';
import { 
  SaveOutlined, ArrowLeftOutlined, 
  FileTextOutlined, AppstoreOutlined 
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import dayjs from 'dayjs';

const { Option } = Select;

const AnnonceFormPage = () => {
  console.log('AnnonceFormPage mounting', { id });
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [evenements, setEvenements] = useState([]);
  const [valeurs, setValeurs] = useState([]);
  const [articles, setArticles] = useState([]);
  const [references, setReferences] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);

  useEffect(() => {
    fetchBaseData();
    if (id) fetchAnnonce();
  }, [id]);

  const fetchBaseData = async () => {
    try {
      const [evResp, valResp] = await Promise.all([
        api.get('/evenements'),
        api.get('/config/valeurs')
      ]);
      setEvenements(evResp.data);
      setValeurs(valResp.data);
    } catch (err) {
      message.error("Erreur de chargement des données de base");
    }
  };

  const fetchAnnonce = async () => {
    setLoading(true);
    try {
      const resp = await api.get(`/annonces/${id}`);
      const annonce = resp.data;
      setSelectedEventId(annonce.evenement_id);
      form.setFieldsValue({
        ...annonce,
        date_generation: dayjs(annonce.date_generation),
        valeurs: annonce.contenu_json?.valeurs || [],
        references: annonce.contenu_json?.references || [],
        articles: annonce.contenu_json?.articles || [],
      });
      fetchEventConfigs(annonce.evenement_id);
    } catch (err) {
      message.error("Erreur de chargement de l'annonce");
    } finally {
      setLoading(false);
    }
  };

  const fetchEventConfigs = async (evId) => {
    try {
      const [artResp, refResp] = await Promise.all([
        axios.get(`/api/config/articles?evenement_id=${evId}`),
        axios.get(`/api/config/references?evenement_id=${evId}`)
      ]);
      setArticles(artResp.data);
      setReferences(refResp.data);
    } catch (err) {
      console.error("Failed to fetch event configs");
    }
  };

  const handleEventChange = (val) => {
    setSelectedEventId(val);
    fetchEventConfigs(val);
    form.setFieldsValue({ references: [], articles: [] });
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const payload = {
        evenement_id: values.evenement_id,
        date_generation: values.date_generation.format('YYYY-MM-DD'),
        statut: values.statut || 'brouillon',
        contenu_json: {
          valeurs: values.valeurs,
          references: values.references,
          articles: values.articles
        }
      };

      if (id) {
        await api.put(`/annonces/${id}`, payload);
        message.success("Annonce mise à jour");
      } else {
        await api.post('/annonces', payload);
        message.success("Annonce créée");
      }
      navigate('/annonces');
    } catch (err) {
      message.error("Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !evenements.length) return <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" /></div>;

  return (
    <div className="fade-in">
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/annonces')}>Retour</Button>
        <h2 style={{ margin: 0 }}>{id ? `Modifier l'Annonce ${form.getFieldValue('numero') || ''}` : 'Nouvelle Annonce'}</h2>
      </Space>

      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ statut: 'brouillon' }}>
        <Row gutter={24}>
          <Col span={16}>
            <Card title={<span><AppstoreOutlined /> Informations Générales</span>} style={{ marginBottom: 24 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="evenement_id" label="Événement Corporate" rules={[{ required: true }]}>
                    <Select onChange={handleEventChange} placeholder="Sélectionner un événement">
                      {(Array.isArray(evenements) ? evenements : []).map(e => <Option key={e.id} value={e.id}>{e.nom}</Option>)}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="date_generation" label="Date de l'Annonce" rules={[{ required: true }]}>
                    <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="statut" label="Statut">
                <Select>
                  <Option value="brouillon">Brouillon</Option>
                  <Option value="valide">Validé</Option>
                  <Option value="diffuse" disabled>Diffusé (Auto)</Option>
                </Select>
              </Form.Item>
            </Card>

            <Card title={<span><FileTextOutlined /> Contenu de l'Annonce</span>}>
              <Form.Item name="valeurs" label="Valeurs concernées">
                <Select mode="multiple" placeholder="Sélectionner les valeurs">
                  {(Array.isArray(valeurs) ? valeurs : []).map(v => <Option key={v.id} value={v.id}>{v.ticker} - {v.libelle}</Option>)}
                </Select>
              </Form.Item>

              <Divider>Références & Articles</Divider>
              
              <Form.Item name="references" label="Références Réglementaires">
                <Select mode="multiple" placeholder="Sélectionner les références">
                  {(Array.isArray(references) ? references : []).map(r => <Option key={r.id} value={r.id}>{r.type}: {r.contenu.substring(0, 50)}...</Option>)}
                </Select>
              </Form.Item>

              <Form.Item name="articles" label="Articles Multilingues">
                <Checkbox.Group style={{ width: '100%' }}>
                  <Row>
                    {(Array.isArray(articles) ? articles : []).map(a => (
                      <Col span={24} key={a.id}>
                        <Checkbox value={a.id} style={{ marginBottom: 8 }}>
                          Article {a.ordre}: {a.contenu_fr.substring(0, 100)}...
                        </Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Checkbox.Group>
              </Form.Item>
            </Card>

            <div style={{ marginTop: 24, textAlign: 'right' }}>
              <Button type="primary" htmlType="submit" size="large" icon={<SaveOutlined />} loading={loading}>
                Enregistrer l'Annonce
              </Button>
            </div>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default AnnonceFormPage;
