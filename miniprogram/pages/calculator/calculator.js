// pages/calculator/calculator.js
// 安全的计算器逻辑，不使用 eval

Page({
  data: {
    expression: '',   // 显示的表达式
    result: '0',      // 当前结果/输入
    currentNum: '',    // 当前正在输入的数字
    prevNum: '',       // 上一个操作数
    lastOp: '',        // 当前选中的运算符
    waitingForNum: false, // 是否等待下一个数字输入
    justCalculated: false // 刚刚按了等号
  },

  // 数字输入
  onNumber(e) {
    const num = e.currentTarget.dataset.num;
    let { currentNum, waitingForNum, justCalculated, expression } = this.data;

    if (justCalculated) {
      // 等号后输入新数字，重置
      this.setData({
        expression: '',
        result: num,
        currentNum: num,
        prevNum: '',
        lastOp: '',
        justCalculated: false,
        waitingForNum: false
      });
      return;
    }

    if (waitingForNum) {
      currentNum = num;
      this.setData({
        currentNum: num,
        result: num,
        waitingForNum: false
      });
    } else {
      // 限制输入长度
      if (currentNum.length >= 12) return;
      currentNum = currentNum + num;
      this.setData({
        currentNum: currentNum,
        result: currentNum
      });
    }
  },

  // 小数点
  onDot() {
    let { currentNum, waitingForNum, justCalculated } = this.data;

    if (justCalculated) {
      this.setData({
        expression: '',
        result: '0.',
        currentNum: '0.',
        prevNum: '',
        lastOp: '',
        justCalculated: false,
        waitingForNum: false
      });
      return;
    }

    if (waitingForNum) {
      currentNum = '0.';
      this.setData({
        currentNum: '0.',
        result: '0.',
        waitingForNum: false
      });
      return;
    }

    if (currentNum.includes('.')) return;
    currentNum = currentNum || '0';
    currentNum = currentNum + '.';
    this.setData({
      currentNum: currentNum,
      result: currentNum
    });
  },

  // 运算符
  onOperator(e) {
    const op = e.currentTarget.dataset.op;
    let { currentNum, prevNum, lastOp, expression, justCalculated } = this.data;

    if (justCalculated) {
      // 等号后继续运算
      const result = this.data.result;
      this.setData({
        prevNum: result,
        lastOp: op,
        expression: result + ' ' + op + ' ',
        currentNum: '',
        waitingForNum: true,
        justCalculated: false
      });
      return;
    }

    if (!currentNum && !prevNum) return;

    if (currentNum && prevNum && lastOp) {
      // 连续运算
      const result = this._calculate(prevNum, currentNum, lastOp);
      const resultStr = this._formatResult(result);
      this.setData({
        prevNum: resultStr,
        lastOp: op,
        expression: resultStr + ' ' + op + ' ',
        result: resultStr,
        currentNum: '',
        waitingForNum: true
      });
    } else if (currentNum) {
      this.setData({
        prevNum: currentNum,
        lastOp: op,
        expression: currentNum + ' ' + op + ' ',
        currentNum: '',
        waitingForNum: true
      });
    } else {
      // 切换运算符
      this.setData({
        lastOp: op,
        expression: prevNum + ' ' + op + ' '
      });
    }
  },

  // 等号
  onEquals() {
    let { currentNum, prevNum, lastOp, expression } = this.data;

    if (!prevNum || !lastOp) {
      // 没有完整表达式，不做计算
      if (currentNum) {
        this.setData({
          justCalculated: true,
          expression: currentNum + ' =',
          result: currentNum
        });
      }
      return;
    }

    if (!currentNum) {
      currentNum = prevNum;
    }

    const result = this._calculate(prevNum, currentNum, lastOp);
    const resultStr = this._formatResult(result);

    this.setData({
      expression: prevNum + ' ' + lastOp + ' ' + currentNum + ' =',
      result: resultStr,
      currentNum: resultStr,
      prevNum: '',
      lastOp: '',
      waitingForNum: false,
      justCalculated: true
    });
  },

  // 清除
  onClear() {
    this.setData({
      expression: '',
      result: '0',
      currentNum: '',
      prevNum: '',
      lastOp: '',
      waitingForNum: false,
      justCalculated: false
    });
  },

  // 正负切换
  onToggleSign() {
    let { currentNum, result, justCalculated } = this.data;

    if (justCalculated) {
      const val = parseFloat(result);
      if (val === 0) return;
      const negated = this._formatResult(-val);
      this.setData({
        result: negated,
        currentNum: negated,
        justCalculated: false
      });
      return;
    }

    if (!currentNum || currentNum === '0') return;
    const val = parseFloat(currentNum);
    const negated = this._formatResult(-val);
    this.setData({
      currentNum: negated,
      result: negated
    });
  },

  // 百分比
  onPercent() {
    let { currentNum, result, justCalculated } = this.data;
    const val = parseFloat(currentNum || result);
    if (isNaN(val)) return;
    const percent = this._formatResult(val / 100);
    this.setData({
      currentNum: percent,
      result: percent,
      justCalculated: false
    });
  },

  // ── 内部方法 ──

  // 安全计算
  _calculate(a, b, op) {
    const numA = parseFloat(a);
    const numB = parseFloat(b);
    if (isNaN(numA) || isNaN(numB)) return 0;

    switch (op) {
      case '+': return numA + numB;
      case '−': return numA - numB;
      case '×': return numA * numB;
      case '÷':
        if (numB === 0) return Infinity;
        return numA / numB;
      default: return numB;
    }
  },

  // 格式化结果
  _formatResult(num) {
    if (!isFinite(num)) return 'Error';
    if (isNaN(num)) return 'Error';

    // 处理浮点精度
    const rounded = Math.round(num * 1e10) / 1e10;
    const str = String(rounded);

    // 过长时截断
    if (str.length > 12) {
      if (Math.abs(rounded) >= 1e12 || (Math.abs(rounded) < 1e-6 && rounded !== 0)) {
        return rounded.toExponential(6);
      }
      return String(Math.round(rounded * 1e8) / 1e8);
    }

    return str;
  }
});