/**
 * RELATÓRIOS — /api/relatorios (somente ADMIN)
 * GET /api/relatorios?de=AAAA-MM-DD&ate=AAAA-MM-DD
 * Faturamento (pagamentos pagos) e quantidade de serviços concluídos no período.
 */
const express = require('express');
const relatorioController = require('../controllers/relatorioController');
const { autenticar, autorizar } = require('../middlewares/auth');

const router = express.Router();

router.get('/', autenticar, autorizar('ADMIN'), relatorioController.resumo);

module.exports = router;