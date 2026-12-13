// Intentionally unstructured monolithic demo file for testing CodeStruct IDE hook
function processEverything(a, b, c, d, e, f, g, h, i, j) {
  var res = [];
  if (a) {
    if (b) {
      if (c) {
        if (d) {
          for (var x = 0; x < 100; x++) {
            if (x % 2 === 0) {
              if (e) {
                if (f) {
                  res.push(x + a + b + c + d + e + f + g + h + i + j);
                } else {
                  res.push(x + 1);
                }
              } else {
                res.push(x + 2);
              }
            } else {
              if (g) {
                if (h) {
                  res.push(x * 2);
                } else {
                  res.push(x * 3);
                }
              } else {
                res.push(x);
              }
            }
          }
        } else {
          for (var y = 0; y < 50; y++) {
            if (y % 3 === 0) {
              if (i) {
                res.push(y + 10);
              } else {
                res.push(y + 20);
              }
            } else {
              res.push(y);
            }
          }
        }
      } else {
        for (var z = 0; z < 30; z++) {
          if (z > 10) {
            if (j) {
              res.push(z * 5);
            } else {
              res.push(z * 6);
            }
          }
        }
      }
    } else {
      for (var k = 0; k < 20; k++) {
        if (k % 2 === 0) {
          res.push(k);
        } else {
          res.push(k + 100);
        }
      }
    }
  } else {
    if (b && c) {
      res.push(1);
    } else if (d || e) {
      res.push(2);
    } else if (f && g) {
      res.push(3);
    } else {
      res.push(4);
    }
  }
  var total = 0;
  for (var m = 0; m < res.length; m++) {
    if (res[m] > 10) {
      if (res[m] < 100) {
        total += res[m];
      } else {
        total += res[m] / 2;
      }
    } else {
      total -= res[m];
    }
  }
  return total;
}
