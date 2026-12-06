const express = require('express');
const pagamentoController = require('../controllers/pagamentoController');
const { autenticar, autorizar } = require('../middlewares/auth');

const router = express.Router();

router.use(autenticar, autorizar('CLIENTE', 'ADMIN'));

router.post('/', pagamentoController.criar);
router.get('/agendamento/:id', pagamentoController.buscarPorAgendamento);
router.post('/:id/confirmar', pagamentoController.confirmar);

module.exports = router;