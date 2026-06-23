// utils/qrcode-lib.js
// QR Code Generator — 基于 Kazuhiko Arase 的 qrcode-generator (MIT)
// https://github.com/nicol-ograve/qrcode-generator
// 适配微信小程序 CommonJS 模块

//---------------------------------------------------------------------
// qrcode (main entry)
//---------------------------------------------------------------------
var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------
  var _this = {};

  var PAD0 = 0xEC;
  var PAD1 = 0x11;

  var _typeNumber;
  var _errorCorrectLevel;
  var _modules;
  var _moduleCount;
  var _dataCache;
  var _dataList;

  //---------------------------------------------------------------------
  // public API
  //---------------------------------------------------------------------
  _this.addData = function(data) {
    _dataList = [];
    var newData = qr8BitByte(data);
    _dataList.push(newData);
    _dataCache = null;
  };

  _this.make = function(typeNumber, errorCorrectLevel) {
    _typeNumber = typeNumber;
    _errorCorrectLevel = errorCorrectLevel;
    _makeImpl(false, getBestMaskPattern());
  };

  _this.isDark = function(row, col) {
    if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
      throw new Error(row + ',' + col);
    }
    return _modules[row][col];
  };

  _this.getModules = function() {
    return _modules;
  };

  _this.getModuleCount = function() {
    return _moduleCount;
  };

  //---------------------------------------------------------------------
  // auto-detect type number
  //---------------------------------------------------------------------
  _this.makeAuto = function(errorCorrectLevel) {
    _errorCorrectLevel = errorCorrectLevel;
    for (var typeNumber = 1; typeNumber <= 40; typeNumber++) {
      _typeNumber = typeNumber;
      _dataList = _dataList; // keep
      try {
        var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
        var buffer = qrBitBuffer();
        var totalDataCount = 0;
        for (var i = 0; i < rsBlocks.length; i++) {
          totalDataCount += rsBlocks[i].dataCount;
        }
        for (var i = 0; i < _dataList.length; i++) {
          var data = _dataList[i];
          buffer.put(data.getMode(), 4);
          buffer.put(data.getLength(), qrUtil.getLengthInBits(data.getMode(), typeNumber));
          data.write(buffer);
        }
        if (buffer.getLengthInBits() <= totalDataCount * 8) {
          _makeImpl(false, getBestMaskPattern());
          return;
        }
      } catch (e) {
        // continue
      }
    }
    throw new Error('Data too long');
  };

  //---------------------------------------------------------------------
  // internal
  //---------------------------------------------------------------------
  var _makeImpl = function(test, maskPattern) {
    _moduleCount = _typeNumber * 4 + 17;
    _modules = new Array(_moduleCount);
    for (var row = 0; row < _moduleCount; row++) {
      _modules[row] = new Array(_moduleCount);
      for (var col = 0; col < _moduleCount; col++) {
        _modules[row][col] = null;
      }
    }

    setupPositionProbePattern(0, 0);
    setupPositionProbePattern(_moduleCount - 7, 0);
    setupPositionProbePattern(0, _moduleCount - 7);
    setupPositionAdjustPattern();
    setupTimingPattern();
    setupTypeInfo(test, maskPattern);

    if (_typeNumber >= 7) {
      setupTypeNumber(test);
    }

    if (_dataCache == null) {
      _dataCache = createData(_typeNumber, _errorCorrectLevel, _dataList);
    }

    mapData(_dataCache, maskPattern);
  };

  var setupPositionProbePattern = function(row, col) {
    for (var r = -1; r <= 7; r++) {
      if (row + r <= -1 || _moduleCount <= row + r) continue;
      for (var c = -1; c <= 7; c++) {
        if (col + c <= -1 || _moduleCount <= col + c) continue;
        if ((0 <= r && r <= 6 && (c == 0 || c == 6))
            || (0 <= c && c <= 6 && (r == 0 || r == 6))
            || (2 <= r && r <= 4 && 2 <= c && c <= 4)) {
          _modules[row + r][col + c] = true;
        } else {
          _modules[row + r][col + c] = false;
        }
      }
    }
  };

  var getBestMaskPattern = function() {
    var minLostPoint = 0;
    var pattern = 0;

    for (var i = 0; i < 8; i++) {
      _makeImpl(true, i);
      var lostPoint = qrLostPoint.getLostPoint(_this);
      if (i == 0 || minLostPoint > lostPoint) {
        minLostPoint = lostPoint;
        pattern = i;
      }
    }
    return pattern;
  };

  var setupTimingPattern = function() {
    for (var r = 8; r < _moduleCount - 8; r++) {
      if (_modules[r][6] != null) continue;
      _modules[r][6] = (r % 2 == 0);
    }
    for (var c = 8; c < _moduleCount - 8; c++) {
      if (_modules[6][c] != null) continue;
      _modules[6][c] = (c % 2 == 0);
    }
  };

  var setupPositionAdjustPattern = function() {
    var pos = qrUtil.getPatternPosition(_typeNumber);
    for (var i = 0; i < pos.length; i++) {
      for (var j = 0; j < pos.length; j++) {
        var row = pos[i];
        var col = pos[j];
        if (_modules[row][col] != null) continue;
        for (var r = -2; r <= 2; r++) {
          for (var c = -2; c <= 2; c++) {
            if (r == -2 || r == 2 || c == -2 || c == 2
                || (r == 0 && c == 0)) {
              _modules[row + r][col + c] = true;
            } else {
              _modules[row + r][col + c] = false;
            }
          }
        }
      }
    }
  };

  var setupTypeNumber = function(test) {
    var bits = qrUtil.getBCHTypeNumber(_typeNumber);
    for (var i = 0; i < 18; i++) {
      var mod = (!test && ((bits >> i) & 1) == 1);
      _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
    }
    for (var i = 0; i < 18; i++) {
      var mod = (!test && ((bits >> i) & 1) == 1);
      _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
    }
  };

  var setupTypeInfo = function(test, maskPattern) {
    var data = (_errorCorrectLevel << 3) | maskPattern;
    var bits = qrUtil.getBCHTypeInfo(data);
    for (var i = 0; i < 15; i++) {
      var mod = (!test && ((bits >> i) & 1) == 1);
      if (i < 6) {
        _modules[i][8] = mod;
      } else if (i < 8) {
        _modules[i + 1][8] = mod;
      } else {
        _modules[_moduleCount - 15 + i][8] = mod;
      }
    }
    for (var i = 0; i < 15; i++) {
      var mod = (!test && ((bits >> i) & 1) == 1);
      if (i < 8) {
        _modules[8][_moduleCount - i - 1] = mod;
      } else if (i < 9) {
        _modules[8][15 - i - 1 + 1] = mod;
      } else {
        _modules[8][15 - i - 1] = mod;
      }
    }
    _modules[_moduleCount - 8][8] = (!test);
  };

  var mapData = function(data, maskPattern) {
    var inc = -1;
    var row = _moduleCount - 1;
    var bitIndex = 7;
    var byteIndex = 0;
    var maskFunc = qrMask.getMask(maskPattern);

    for (var col = _moduleCount - 1; col > 0; col -= 2) {
      if (col == 6) col--;
      while (true) {
        for (var c = 0; c < 2; c++) {
          if (_modules[row][col - c] == null) {
            var dark = false;
            if (byteIndex < data.length) {
              dark = (((data[byteIndex] >>> bitIndex) & 1) == 1);
            }
            var mask = maskFunc(row, col - c);
            if (mask) {
              dark = !dark;
            }
            _modules[row][col - c] = dark;
            bitIndex--;
            if (bitIndex == -1) {
              byteIndex++;
              bitIndex = 7;
            }
          }
        }
        row += inc;
        if (row < 0 || _moduleCount <= row) {
          row -= inc;
          inc = -inc;
          break;
        }
      }
    }
  };

  var createData = function(typeNumber, errorCorrectLevel, dataList) {
    var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
    var buffer = qrBitBuffer();

    for (var i = 0; i < dataList.length; i++) {
      var data = dataList[i];
      buffer.put(data.getMode(), 4);
      buffer.put(data.getLength(), qrUtil.getLengthInBits(data.getMode(), typeNumber));
      data.write(buffer);
    }

    var totalDataCount = 0;
    for (var i = 0; i < rsBlocks.length; i++) {
      totalDataCount += rsBlocks[i].dataCount;
    }

    if (buffer.getLengthInBits() > totalDataCount * 8) {
      throw new Error('code length overflow. ('
        + buffer.getLengthInBits()
        + '>'
        + totalDataCount * 8
        + ')');
    }

    if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
      buffer.put(0, 4);
    }

    while (buffer.getLengthInBits() % 8 != 0) {
      buffer.putBit(false);
    }

    while (true) {
      if (buffer.getLengthInBits() >= totalDataCount * 8) break;
      buffer.put(PAD0, 8);
      if (buffer.getLengthInBits() >= totalDataCount * 8) break;
      buffer.put(PAD1, 8);
    }

    return createBytes(buffer, rsBlocks);
  };

  var createBytes = function(buffer, rsBlocks) {
    var offset = 0;
    var maxDcCount = 0;
    var maxEcCount = 0;
    var dcdata = new Array(rsBlocks.length);
    var ecdata = new Array(rsBlocks.length);

    for (var r = 0; r < rsBlocks.length; r++) {
      var dcCount = rsBlocks[r].dataCount;
      var ecCount = rsBlocks[r].totalCount - dcCount;

      maxDcCount = Math.max(maxDcCount, dcCount);
      maxEcCount = Math.max(maxEcCount, ecCount);

      dcdata[r] = new Array(dcCount);
      for (var i = 0; i < dcdata[r].length; i++) {
        dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
      }
      offset += dcCount;

      var rsPoly = qrPolynomial.getErrorCorrectPolynomial(ecCount);
      var rawPoly = qrPolynomial.make(dcdata[r], rsPoly.getLength() - 1);

      var modPoly = rawPoly.mod(rsPoly);
      ecdata[r] = new Array(rsPoly.getLength() - 1);
      for (var i = 0; i < ecdata[r].length; i++) {
        var modIndex = i + modPoly.getLength() - ecdata[r].length;
        ecdata[r][i] = (modIndex >= 0) ? modPoly.getAt(modIndex) : 0;
      }
    }

    var totalCodeCount = 0;
    for (var i = 0; i < rsBlocks.length; i++) {
      totalCodeCount += rsBlocks[i].totalCount;
    }

    var data = new Array(totalCodeCount);
    var index = 0;

    for (var i = 0; i < maxDcCount; i++) {
      for (var r = 0; r < rsBlocks.length; r++) {
        if (i < dcdata[r].length) {
          data[index] = dcdata[r][i];
          index++;
        }
      }
    }

    for (var i = 0; i < maxEcCount; i++) {
      for (var r = 0; r < rsBlocks.length; r++) {
        if (i < ecdata[r].length) {
          data[index] = ecdata[r][i];
          index++;
        }
      }
    }

    return data;
  };

  return _this;
};

//---------------------------------------------------------------------
// qr8BitByte (UTF-8 encoding)
//---------------------------------------------------------------------
var qr8BitByte = function(data) {
  var _mode = 4; // MODE_8BIT_BYTE
  var _data = data;
  var _bytes = [];

  // UTF-8 encode
  for (var i = 0; i < _data.length; i++) {
    var c = _data.charCodeAt(i);
    if (c < 0x80) {
      _bytes.push(c);
    } else if (c < 0x800) {
      _bytes.push(0xC0 | (c >> 6));
      _bytes.push(0x80 | (c & 0x3F));
    } else if (c < 0x10000) {
      _bytes.push(0xE0 | (c >> 12));
      _bytes.push(0x80 | ((c >> 6) & 0x3F));
      _bytes.push(0x80 | (c & 0x3F));
    } else {
      _bytes.push(0xF0 | (c >> 18));
      _bytes.push(0x80 | ((c >> 12) & 0x3F));
      _bytes.push(0x80 | ((c >> 6) & 0x3F));
      _bytes.push(0x80 | (c & 0x3F));
    }
  }

  var _this = {};
  _this.getMode = function() { return _mode; };
  _this.getLength = function() { return _bytes.length; };
  _this.write = function(buffer) {
    for (var i = 0; i < _bytes.length; i++) {
      buffer.put(_bytes[i], 8);
    }
  };
  return _this;
};

//---------------------------------------------------------------------
// qrUtil
//---------------------------------------------------------------------
var qrUtil = {
  PATTERN_POSITION_TABLE: [
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
    [6, 34, 62],
    [6, 26, 46, 66],
    [6, 26, 48, 70],
    [6, 26, 50, 74],
    [6, 30, 54, 78],
    [6, 30, 56, 82],
    [6, 30, 58, 86],
    [6, 34, 62, 90],
    [6, 28, 50, 72, 94],
    [6, 26, 50, 74, 98],
    [6, 30, 54, 78, 102],
    [6, 28, 54, 80, 106],
    [6, 32, 58, 84, 110],
    [6, 30, 58, 86, 114],
    [6, 34, 62, 90, 118],
    [6, 26, 50, 74, 98, 122],
    [6, 30, 54, 78, 102, 126],
    [6, 26, 52, 78, 104, 130],
    [6, 30, 56, 82, 108, 134],
    [6, 34, 60, 86, 112, 138],
    [6, 30, 58, 86, 114, 142],
    [6, 34, 62, 90, 118, 146],
    [6, 30, 54, 78, 102, 126, 150],
    [6, 24, 50, 76, 102, 128, 154],
    [6, 28, 54, 80, 106, 132, 158],
    [6, 32, 58, 84, 110, 136, 162],
    [6, 26, 54, 82, 110, 138, 166],
    [6, 30, 58, 86, 114, 142, 170]
  ],

  G15: (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
  G18: (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
  G15_MASK: (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1),

  getBCHTypeInfo: function(data) {
    var d = data << 10;
    while (qrUtil.getBCHDigit(d) - qrUtil.getBCHDigit(qrUtil.G15) >= 0) {
      d ^= (qrUtil.G15 << (qrUtil.getBCHDigit(d) - qrUtil.getBCHDigit(qrUtil.G15)));
    }
    return ((data << 10) | d) ^ qrUtil.G15_MASK;
  },

  getBCHTypeNumber: function(data) {
    var d = data << 12;
    while (qrUtil.getBCHDigit(d) - qrUtil.getBCHDigit(qrUtil.G18) >= 0) {
      d ^= (qrUtil.G18 << (qrUtil.getBCHDigit(d) - qrUtil.getBCHDigit(qrUtil.G18)));
    }
    return (data << 12) | d;
  },

  getBCHDigit: function(data) {
    var digit = 0;
    while (data != 0) {
      digit++;
      data >>>= 1;
    }
    return digit;
  },

  getPatternPosition: function(typeNumber) {
    return qrUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
  },

  getLengthInBits: function(mode, type) {
    if (1 <= type && type < 10) {
      switch (mode) {
        case 1: return 10; // numeric
        case 2: return 9;  // alphanumeric
        case 4: return 8;  // 8bit byte
        case 8: return 8;  // kanji
        default: throw new Error('mode:' + mode);
      }
    } else if (type < 27) {
      switch (mode) {
        case 1: return 12;
        case 2: return 11;
        case 4: return 16;
        case 8: return 10;
        default: throw new Error('mode:' + mode);
      }
    } else if (type < 41) {
      switch (mode) {
        case 1: return 14;
        case 2: return 13;
        case 4: return 16;
        case 8: return 12;
        default: throw new Error('mode:' + mode);
      }
    } else {
      throw new Error('type:' + type);
    }
  }
};

//---------------------------------------------------------------------
// qrMask
//---------------------------------------------------------------------
var qrMask = {
  getMask: function(maskPattern) {
    switch (maskPattern) {
      case 0: return function(i, j) { return (i + j) % 2 == 0; };
      case 1: return function(i, j) { return i % 2 == 0; };
      case 2: return function(i, j) { return j % 3 == 0; };
      case 3: return function(i, j) { return (i + j) % 3 == 0; };
      case 4: return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0; };
      case 5: return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case 6: return function(i, j) { return ((i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case 7: return function(i, j) { return ((i * j) % 3 + (i + j) % 2) % 2 == 0; };
      default: throw new Error('bad maskPattern:' + maskPattern);
    }
  }
};

//---------------------------------------------------------------------
// qrPolynomial
//---------------------------------------------------------------------
var qrPolynomial = {
  make: function(num, shift) {
    if (num.length == undefined) throw new Error(num.length + '/' + shift);
    var offset = 0;
    while (offset < num.length && num[offset] == 0) offset++;
    var _num = new Array(num.length - offset + shift);
    for (var i = 0; i < num.length - offset; i++) {
      _num[i] = num[i + offset];
    }
    return qrPolynomial.create(_num);
  },

  create: function(num) {
    var _this = {};
    _this.getAt = function(index) { return num[index]; };
    _this.getLength = function() { return num.length; };
    _this.multiply = function(e) {
      var _num = new Array(_this.getLength() + e.getLength() - 1);
      for (var i = 0; i < _this.getLength(); i++) {
        for (var j = 0; j < e.getLength(); j++) {
          _num[i + j] ^= qrMath.gexp(qrMath.glog(_this.getAt(i)) + qrMath.glog(e.getAt(j)));
        }
      }
      return qrPolynomial.create(_num);
    };
    _this.mod = function(e) {
      if (_this.getLength() - e.getLength() < 0) return _this;
      var ratio = qrMath.glog(_this.getAt(0)) - qrMath.glog(e.getAt(0));
      var _num = new Array(_this.getLength());
      for (var i = 0; i < _this.getLength(); i++) {
        _num[i] = _this.getAt(i);
      }
      for (var i = 0; i < e.getLength(); i++) {
        _num[i] ^= qrMath.gexp(qrMath.glog(e.getAt(i)) + ratio);
      }
      return qrPolynomial.make(_num, 0).mod(e);
    };
    return _this;
  },

  getErrorCorrectPolynomial: function(errorCorrectLength) {
    var a = qrPolynomial.create([1]);
    for (var i = 0; i < errorCorrectLength; i++) {
      a = a.multiply(qrPolynomial.create([1, qrMath.gexp(i)]));
    }
    return a;
  }
};

//---------------------------------------------------------------------
// qrMath (GF(256))
//---------------------------------------------------------------------
var qrMath = function() {
  var EXP_TABLE = new Array(256);
  var LOG_TABLE = new Array(256);

  for (var i = 0; i < 8; i++) {
    EXP_TABLE[i] = 1 << i;
  }
  for (var i = 8; i < 256; i++) {
    EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
  }
  for (var i = 0; i < 255; i++) {
    LOG_TABLE[EXP_TABLE[i]] = i;
  }

  var _this = {};
  _this.glog = function(n) {
    if (n < 1) throw new Error('glog(' + n + ')');
    return LOG_TABLE[n];
  };
  _this.gexp = function(n) {
    while (n < 0) n += 255;
    while (n >= 256) n -= 255;
    return EXP_TABLE[n];
  };
  return _this;
}();

//---------------------------------------------------------------------
// qrLostPoint
//---------------------------------------------------------------------
var qrLostPoint = {
  getLostPoint: function(qrCode) {
    var moduleCount = qrCode.getModuleCount();
    var lostPoint = 0;

    // LEVEL1
    for (var row = 0; row < moduleCount; row++) {
      for (var col = 0; col < moduleCount; col++) {
        var sameCount = 0;
        var dark = qrCode.isDark(row, col);
        for (var r = -1; r <= 1; r++) {
          if (row + r < 0 || moduleCount <= row + r) continue;
          for (var c = -1; c <= 1; c++) {
            if (col + c < 0 || moduleCount <= col + c) continue;
            if (r == 0 && c == 0) continue;
            if (dark == qrCode.isDark(row + r, col + c)) sameCount++;
          }
        }
        if (sameCount > 5) lostPoint += (3 + sameCount - 5);
      }
    }

    // LEVEL2
    for (var row = 0; row < moduleCount - 1; row++) {
      for (var col = 0; col < moduleCount - 1; col++) {
        var count = 0;
        if (qrCode.isDark(row, col)) count++;
        if (qrCode.isDark(row + 1, col)) count++;
        if (qrCode.isDark(row, col + 1)) count++;
        if (qrCode.isDark(row + 1, col + 1)) count++;
        if (count == 0 || count == 4) lostPoint += 3;
      }
    }

    // LEVEL3
    for (var row = 0; row < moduleCount; row++) {
      for (var col = 0; col < moduleCount - 6; col++) {
        if (qrCode.isDark(row, col)
            && !qrCode.isDark(row, col + 1)
            && qrCode.isDark(row, col + 2)
            && qrCode.isDark(row, col + 3)
            && qrCode.isDark(row, col + 4)
            && !qrCode.isDark(row, col + 5)
            && qrCode.isDark(row, col + 6)) {
          lostPoint += 40;
        }
      }
    }
    for (var col = 0; col < moduleCount; col++) {
      for (var row = 0; row < moduleCount - 6; row++) {
        if (qrCode.isDark(row, col)
            && !qrCode.isDark(row + 1, col)
            && qrCode.isDark(row + 2, col)
            && qrCode.isDark(row + 3, col)
            && qrCode.isDark(row + 4, col)
            && !qrCode.isDark(row + 5, col)
            && qrCode.isDark(row + 6, col)) {
          lostPoint += 40;
        }
      }
    }

    // LEVEL4
    var darkCount = 0;
    for (var col = 0; col < moduleCount; col++) {
      for (var row = 0; row < moduleCount; row++) {
        if (qrCode.isDark(row, col)) darkCount++;
      }
    }
    var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
    lostPoint += ratio * 10;

    return lostPoint;
  }
};

//---------------------------------------------------------------------
// qrBitBuffer
//---------------------------------------------------------------------
var qrBitBuffer = function() {
  var _buffer = [];
  var _length = 0;
  var _this = {};

  _this.getBuffer = function() { return _buffer; };
  _this.getAt = function(index) {
    var bufIndex = Math.floor(index / 8);
    return ((_buffer[bufIndex] >>> (7 - index % 8)) & 1) == 1;
  };
  _this.put = function(num, length) {
    for (var i = 0; i < length; i++) {
      _this.putBit(((num >>> (length - i - 1)) & 1) == 1);
    }
  };
  _this.getLengthInBits = function() { return _length; };
  _this.putBit = function(bit) {
    var bufIndex = Math.floor(_length / 8);
    if (_buffer.length <= bufIndex) _buffer.push(0);
    if (bit) _buffer[bufIndex] |= (0x80 >>> (_length % 8));
    _length++;
  };
  return _this;
};

//---------------------------------------------------------------------
// QRRSBlock (Reed-Solomon block parameters — ISO/IEC 18004)
//---------------------------------------------------------------------
var QRRSBlock = function() {
  // [totalCount, dataCount] per block, repeated by count
  // Format: [count1, total1, data1, count2, total2, data2, ...]
  var RS_BLOCK_TABLE = [
    // L  M  Q  H (for each version 1-40)
    // Version 1
    [1, 26, 19],  [1, 26, 16],  [1, 26, 13],  [1, 26, 9],
    // Version 2
    [1, 44, 34],  [1, 44, 28],  [1, 44, 22],  [1, 44, 16],
    // Version 3
    [1, 70, 55],  [1, 70, 44],  [2, 35, 17],  [2, 35, 13],
    // Version 4
    [1, 100, 80], [2, 50, 32],  [2, 50, 24],  [4, 25, 9],
    // Version 5
    [1, 134, 108],[2, 67, 43],  [2, 33, 15, 2, 34, 16], [2, 33, 11, 2, 34, 12],
    // Version 6
    [2, 86, 68],  [4, 43, 27],  [4, 43, 19],  [4, 43, 15],
    // Version 7
    [2, 98, 78],  [4, 49, 31],  [2, 32, 14, 4, 33, 15], [4, 39, 13, 1, 40, 14],
    // Version 8
    [2, 121, 97], [2, 60, 38, 2, 61, 39], [4, 40, 18, 2, 41, 19], [4, 40, 14, 2, 41, 15],
    // Version 9
    [2, 146, 116],[3, 58, 36, 2, 59, 37], [4, 36, 16, 4, 37, 17], [4, 36, 12, 4, 37, 13],
    // Version 10
    [2, 86, 68, 2, 87, 69], [4, 69, 43, 1, 70, 44], [6, 43, 19, 2, 44, 20], [6, 43, 15, 2, 44, 16],
    // Version 11
    [4, 101, 81], [1, 80, 50, 4, 81, 51], [4, 50, 22, 4, 51, 23], [3, 36, 12, 8, 37, 13],
    // Version 12
    [2, 116, 92, 2, 117, 93], [6, 58, 36, 2, 59, 37], [4, 46, 20, 6, 47, 21], [7, 42, 14, 4, 43, 15],
    // Version 13
    [4, 133, 107], [8, 59, 37, 1, 60, 38], [8, 44, 20, 4, 45, 21], [12, 33, 11, 4, 34, 12],
    // Version 14
    [3, 145, 115, 1, 146, 116], [4, 64, 40, 5, 65, 41], [11, 36, 16, 5, 37, 17], [11, 36, 12, 5, 37, 13],
    // Version 15
    [5, 109, 87, 1, 110, 88], [5, 65, 41, 5, 66, 42], [5, 54, 24, 7, 55, 25], [11, 36, 12, 7, 37, 13],
    // Version 16
    [5, 122, 98, 1, 123, 99], [7, 73, 45, 3, 74, 46], [15, 43, 19, 2, 44, 20], [3, 45, 15, 13, 46, 16],
    // Version 17
    [1, 135, 107, 5, 136, 108], [10, 74, 46, 1, 75, 47], [1, 50, 22, 15, 51, 23], [2, 42, 14, 17, 43, 15],
    // Version 18
    [5, 150, 120, 1, 151, 121], [9, 69, 43, 4, 70, 44], [17, 50, 22, 1, 51, 23], [2, 42, 14, 19, 43, 15],
    // Version 19
    [3, 141, 113, 4, 142, 114], [3, 70, 44, 11, 71, 45], [17, 47, 21, 4, 48, 22], [9, 39, 13, 16, 40, 14],
    // Version 20
    [3, 135, 107, 5, 136, 108], [3, 67, 41, 13, 68, 42], [15, 54, 24, 5, 55, 25], [15, 43, 15, 10, 44, 16],
    // Version 21
    [4, 144, 116, 4, 145, 117], [17, 68, 42], [17, 50, 22, 6, 51, 23], [19, 46, 16, 6, 47, 17],
    // Version 22
    [2, 139, 111, 7, 140, 112], [17, 74, 46], [7, 54, 24, 16, 55, 25], [34, 37, 13],
    // Version 23
    [4, 151, 121, 5, 152, 122], [4, 75, 47, 14, 76, 48], [11, 54, 24, 14, 55, 25], [16, 45, 15, 14, 46, 16],
    // Version 24
    [6, 147, 117, 4, 148, 118], [6, 73, 45, 14, 74, 46], [11, 54, 24, 16, 55, 25], [30, 46, 16, 2, 47, 17],
    // Version 25
    [8, 132, 106, 4, 133, 107], [8, 75, 47, 13, 76, 48], [7, 54, 24, 22, 55, 25], [22, 45, 15, 13, 46, 16],
    // Version 26
    [10, 142, 114, 2, 143, 115], [19, 74, 46, 4, 75, 47], [28, 50, 22, 6, 51, 23], [33, 46, 16, 4, 47, 17],
    // Version 27
    [8, 152, 122, 4, 153, 123], [22, 73, 45, 3, 74, 46], [8, 53, 23, 26, 54, 24], [12, 45, 15, 28, 46, 16],
    // Version 28
    [3, 147, 117, 10, 148, 118], [3, 73, 45, 23, 74, 46], [4, 54, 24, 31, 55, 25], [11, 45, 15, 31, 46, 16],
    // Version 29
    [7, 146, 116, 7, 147, 117], [21, 73, 45, 7, 74, 46], [1, 53, 23, 37, 54, 24], [19, 45, 15, 26, 46, 16],
    // Version 30
    [5, 145, 115, 10, 146, 116], [19, 75, 47, 10, 76, 48], [15, 54, 24, 25, 55, 25], [23, 45, 15, 25, 46, 16],
    // Version 31
    [13, 145, 115, 3, 146, 116], [2, 74, 46, 29, 75, 47], [42, 54, 24, 1, 55, 25], [23, 45, 15, 28, 46, 16],
    // Version 32
    [17, 145, 115], [10, 74, 46, 23, 75, 47], [10, 54, 24, 35, 55, 25], [19, 45, 15, 35, 46, 16],
    // Version 33
    [17, 145, 115, 1, 146, 116], [14, 74, 46, 21, 75, 47], [29, 54, 24, 19, 55, 25], [11, 45, 15, 46, 46, 16],
    // Version 34
    [13, 145, 115, 6, 146, 116], [14, 74, 46, 23, 75, 47], [44, 54, 24, 7, 55, 25], [59, 46, 16, 1, 47, 17],
    // Version 35
    [12, 151, 121, 7, 152, 122], [12, 75, 47, 26, 76, 48], [39, 54, 24, 14, 55, 25], [22, 45, 15, 41, 46, 16],
    // Version 36
    [6, 151, 121, 14, 152, 122], [6, 75, 47, 34, 76, 48], [46, 54, 24, 10, 55, 25], [2, 45, 15, 64, 46, 16],
    // Version 37
    [17, 152, 122, 4, 153, 123], [29, 74, 46, 14, 75, 47], [49, 54, 24, 10, 55, 25], [24, 45, 15, 46, 46, 16],
    // Version 38
    [4, 152, 122, 18, 153, 123], [13, 74, 46, 32, 75, 47], [48, 54, 24, 14, 55, 25], [42, 45, 15, 32, 46, 16],
    // Version 39
    [20, 147, 117, 4, 148, 118], [40, 75, 47, 7, 76, 48], [43, 54, 24, 22, 55, 25], [10, 45, 15, 67, 46, 16],
    // Version 40
    [19, 148, 118, 6, 149, 119], [18, 75, 47, 31, 76, 48], [34, 54, 24, 34, 55, 25], [20, 45, 15, 61, 46, 16]
  ];

  var _this = {};

  _this.getRSBlocks = function(typeNumber, errorCorrectLevel) {
    var rsBlock = getRsBlockTable(typeNumber, errorCorrectLevel);
    if (rsBlock == undefined) {
      throw new Error('bad rs block @ typeNumber:' + typeNumber + '/errorCorrectLevel:' + errorCorrectLevel);
    }
    var length = rsBlock.length / 3;
    var list = [];
    for (var i = 0; i < length; i++) {
      var count = rsBlock[i * 3 + 0];
      var totalCount = rsBlock[i * 3 + 1];
      var dataCount = rsBlock[i * 3 + 2];
      for (var j = 0; j < count; j++) {
        list.push({ totalCount: totalCount, dataCount: dataCount });
      }
    }
    return list;
  };

  var getRsBlockTable = function(typeNumber, errorCorrectLevel) {
    // errorCorrectLevel: 1=L, 0=M, 3=Q, 2=H
    switch (errorCorrectLevel) {
      case 1: return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0]; // L
      case 0: return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1]; // M
      case 3: return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2]; // Q
      case 2: return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3]; // H
      default: throw new Error('ecl:' + errorCorrectLevel);
    }
  };

  return _this;
}();

//---------------------------------------------------------------------
// Public API
//---------------------------------------------------------------------
var EC_LEVEL = { L: 1, M: 0, Q: 3, H: 2 };

module.exports = {
  EC_LEVEL: EC_LEVEL,
  generate: function(text, ecLevelStr) {
    var ecLevel = EC_LEVEL[ecLevelStr] !== undefined ? EC_LEVEL[ecLevelStr] : EC_LEVEL.M;
    var qr = qrcode();
    qr.addData(text);
    qr.makeAuto(ecLevel);
    return {
      modules: qr.getModules(),
      size: qr.getModuleCount(),
      version: 0 // auto-detected
    };
  }
};
