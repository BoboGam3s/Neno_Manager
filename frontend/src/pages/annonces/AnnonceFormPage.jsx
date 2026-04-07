import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, DatePicker, Select, Card, Checkbox, 
  Space, Divider, message, Spin, Row, Col 
} from 'antd';
import { 
  SaveOutlined, ArrowLeftOutlined, 
  FileTextOutlined, AppstoreOutlined, PlusOutlined, MinusCircleOutlined 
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
  const [selectedEventConfig, setSelectedEventConfig] = useState(null);
  const [formSchema, setFormSchema] = useState([]);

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
        resultats_operation: annonce.contenu_json?.resultats_operation || []
      });

      const evt = evenements.find(e => e.id === annonce.evenement_id);
      if (evt?.config) {
        setSelectedEventConfig(evt.config);
        if (evt.config.form_schema) setFormSchema(typeof evt.config.form_schema === 'string' ? JSON.parse(evt.config.form_schema) : evt.config.form_schema);
      }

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
    const evt = evenements.find(e => e.id === val);
    let schema = [];
    let config = null;

    if (evt && evt.config) {
      config = evt.config;
      setSelectedEventConfig(config);
      if (config.form_schema) {
        schema = typeof config.form_schema === 'string' ? JSON.parse(config.form_schema) : config.form_schema;
      }
    }
    setFormSchema(schema);

    form.setFieldsValue({ 
      references: [], 
      articles: [],
      article_loi: config?.article_loi || '',
      article_reglement_general: config?.article_reglement_general || '',
      circulaire_cdvm: config?.circulaire_cdvm || '',
      instance: config?.instance || '',
      resultats_operation: []
    });
  };

  const renderDynamicField = (field) => {
    switch(field.type) {
      case 'date':
        return <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />;
      case 'number':
        return <Input type="number" />;
      case 'select':
        return <Select><Option value="val1">Option 1 (To map)</Option></Select>;
      case 'textarea':
        return <Input.TextArea rows={3} />;
      case 'text':
      default:
        return <Input />;
    }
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
          articles: values.articles,
          ...values.contenu_json,
          resultats_operation: values.resultats_operation || []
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

            {formSchema.length > 0 && (
              <Card title={<span><AppstoreOutlined /> Détails Spécifiques à l'Événement</span>} style={{ marginBottom: 24, marginTop: 24 }}>
                <Row gutter={16}>
                  {formSchema.map(f => (
                    <Col span={12} key={f.key}>
                      <Form.Item 
                        name={['contenu_json', f.key]} 
                        label={f.label_fr || f.key} 
                        rules={[{ required: f.required }]}
                      >
                        {renderDynamicField(f)}
                      </Form.Item>
                    </Col>
                  ))}
                </Row>
              </Card>
            )}

            {selectedEventConfig && (
              <Card title="Cadre Légal & Réglementaire Auto-peuplé" style={{ marginBottom: 24 }}>
                 <Row gutter={16}>
                   <Col span={12}>
                     <Form.Item name="article_loi" label="Loi">
                       <Input disabled />
                     </Form.Item>
                   </Col>
                   <Col span={12}>
                     <Form.Item name="article_reglement_general" label="Règlement Général">
                       <Input disabled />
                     </Form.Item>
                   </Col>
                 </Row>
                 <Row gutter={16}>
                   <Col span={12}>
                     <Form.Item name="circulaire_cdvm" label="Circulaire CDVM">
                       <Input disabled />
                     </Form.Item>
                   </Col>
                   <Col span={12}>
                     <Form.Item name="instance" label="Instance">
                       <Input disabled />
                     </Form.Item>
                   </Col>
                 </Row>
              </Card>
            )}

            <Card title={<span><AppstoreOutlined /> Résultats de l'Opération</span>} style={{ marginBottom: 24 }}>
              <Form.List name="resultats_operation">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Row gutter={8} key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'categorie']}
                            rules={[{ required: true, message: 'Cat. requise' }]}
                          >
                            <Input placeholder="Catégorie (ex: Personnes Physiques)" />
                          </Form.Item>
                        </Col>
                        <Col span={7}>
                          <Form.Item
                            {...restField}
                            name={[name, 'titres_demandes']}
                          >
                            <Input type="number" placeholder="Titres demandés" />
                          </Form.Item>
                        </Col>
                        <Col span={7}>
                          <Form.Item
                            {...restField}
                            name={[name, 'titres_servis']}
                          >
                            <Input type="number" placeholder="Titres servis" />
                          </Form.Item>
                        </Col>
                        <Col span={2}>
                          <MinusCircleOutlined onClick={() => remove(name)} style={{ color: 'red', fontSize: '18px' }} />
                        </Col>
                      </Row>
                    ))}
                    <Form.Item>
                      <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                        Ajouter une ligne de résultat
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>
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
