// The koala. Written by src/make.py from src/actor.js: the sheet and the table of frames are put in there.
// The world says where places are and how to get there (see world/INTERFACE.md); this file knows how the koala moves.
// A frame is 48 by 48, looking right. The point between its feet is column 23, the top of row 44.
// On a stem its feet point is 8 pixels away from the stem's near edge. Walks, climbs and holds are drawn for five slopes: this.tilt picks one.
(() => {
const SHEET = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAkAAAAHgCAMAAAB6sCJ3AAAAP1BMVEUAAAD07+YTGRbWakbPx7bppIwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADa70dcAAAAEHRSTlMA//////8AAAAAAAAAAAAALD5QaQAAJqZJREFUeNrtnYvWpKoOhLV2n/d/5TP/rVuRS1UkNtjJrLVndq+oAQpE0HzLEhYWFhYWFhYWFhYWFnbe8GVRDWFW+axfpkooI7reOrzgEr49bbSe6RL/j3y+JSQ0z4/qcDxT8QSyGvRLODew2tP0njlj/C/9/HOlz4+n5n4K8XXQ5rcuglMv4d3Aak+Te+ac8eM7hK2MViixIP1H9niDGtRLeDew2tPknjln/L/6SRTEBJMc83sgsq1rUIN6CfcGVnuaxX/G+PEroH1T4XWTZVW3+Q1nBadfwb2B8z2tn/+08VcFVG4rFJsXx0N0OahX8G/gekfr4j9n/IXGxWuULDdvbkQpCEiXg3SFSxo4/FfQ8xkXAelyGEpAxY7WyX/W+I+t9OuI2rCVa93fX3FeDuoV/Bu41tF6+M8cP7LN1BDQWmjeypAlyEG+gnsDVzpaH/+Z4z+44r///gNYzbVncroc9k+p1EDt3MDljtbJf+b4oQpoe8S3szLIUY8OlQvgPQ1c6mjd/CeOXxfQ8lLBtn2LBRAFp1/gggYu1FM//3njzzoyN+FD+9b2/ax64C5wQQOHf9E/49lZQAY9hIAm8kd2k4GaxIWAwj91/ace0Iqg7ndn9MBewL9Cc/1s6eg/c/wHV2FIgY8ecHhsE15xcGngYz9bPf3nih/ZlZeqgI7hU9HQghPPf0EDL8LCncV/7vixMW7hC+mghY6CkM9/SQMn/Wzp6z97/Icth0qbIRlMci+tnhGEfP4LKui5AfV8rbKv/+zxv+bOuzfdqhOavws0J02iIOTzX1BB+K0SCG/+Kv6zx38YIigBsbNuZAXRFpA4q3esoI0rfXtR/GePH+uaG4A6Ccjb/9IKkisUY8VD+2M9ISBI+mm1sCgI+fynCgz6CQnsaLjz5y9gE9wKp/ixiuX9u8Dvi15obY7SDeztv78D+1WQo4C2/owiTpyfjV+uT0o7B7mZ7niUgPjzZwagIQQkDHH7Uzud3yQg2z4St40x1AiUdBhaQEIFGQWkCuJ3ctz//FL8en3eQ0BYV7ce5i6g7QEOgrMIiK9Padm60MC9JsXi+XdbJT4CMj318HpIqwi9BafHr1WPuCquNrC3f6ZGiWVcuYJkAW2OION5xf8A7w+ndSmpPuV9v+MkF70Ep57/eAmifjQBGRb6tkfQOSteS65LVwEZV8bpfbwF0jbe9iVV9gVVadQVz3/QHMA3MNPBXh+4cc31Smrz8+3Jg95JBaWfneCgbJWw+tm2AdcDlNrfvp1BvZ/xjBybf3U8/8/rBFof2O4dc3mRIHjv0pI8Hg/6HvC91fOgFfe78LIoCuLjh6AgJWfRLj0N+SGcp/+/I/5V+f5jzXYLLItUP3ZvRT/ffebxYBT0MsJ7ewDn/eB7r541DcevoLkXGJ38vxX0bbZRwtcbypj+Vw7uGld4uyR73L5DwLxP4O3/8mJfv1mEc1/pPWv8YWFhYWFhYWFhYWFhYWFhYWFhy5XUGm/oiDMESLzAcFCi0fhQY/m7c4bECxigRLPrx5la4+vvzhkSL6BjaGa/1VwBBfHzd+cMiRfQMTS3AIx5U2v8/N05Q+IFZAzN9IAxlQ81lr87Z0i8gIFKND0gbWqKiDtnSLyAjqG5O2BsEgGtXpwh8QIGisgdAGOrM7bGz9+dM3SdgOYFpHlTQVz93TlDpgusAobmBneCXHnfiLmR/N05Q+IFDBiaGwDSKpSP7OTemyKi+HtzhqrnRw8MzR0AaUXKB1Orb6aOeHOGVKyMjqG5AyCtkCIdrfXcEXL4e3OGVKyMAUNzU8BYA3E4DgTClTOEgn9XCMQ9AWM3FZDmv8tH4CygmQFpFcLYCuGepw1xnUrq2MD7jCiE/25zVhXQzfhQUObdr5oT/JdO2BE/zlBJQLVVBQOW6I58qEbeihwWBPRSQWfsSBH7UhgRiw188E8S2DTOjyR5BBvPLYBkyC2MtDOHZ3JukENQeZ1J9y85t14KShr46J9J5Vc5P47pR6h47gFIU/lQKRYEzcfh4xocqpRewT/NfYbN8SAFlysyDu8M1c6PNa+gZjw3AaRl+FC0P3PEzhlLZZ0p5//UKBoP50D7PcBcA2f98Xrhhjg/tq87KvHcCJCW8KGoHHHKOwVP//qcKdnwwWZWBkbPzQVmsoHxGgGJ8+9WlaR47gEYO/Ch2gxCSEuh2LIXmDU/oz+3m5RvYBTT1GFpnn+flWyR4pkfMJbhQ4n+7fFHWXzv4o9zHQDJra5x/sOtUc/WPS9gLJOIV/Tn8F/SbuHRn1o0prokGH/kHk3L/lg1/zsDxlqqzggOquA4Xhilnw7xEO9ndPe/roHh7b8e+FBK7nlwT5AQN5sP/nzqc6ip1dsLWCDOr/qf4ottG1hpXwc2SMKHol8B2cxCWf6Uxn/R/Z8UTk3QaKarBnV+1T+3bevFL7tAQOZ3iPglC1DZ1e3+UjxcA+e/5ejnf4535iggeYi7QkDPdnP0744zusLfSmj0F5CAJ6KLnf+2ChilwdR4BvD3JzR6CmgpfOzC+RNbGdBGlHOLsu14Sg/ccCpvO55kAOosIHXSfbiHSe/kwtDA6pAlCdTUAdR43ux/eHeEXPfFujo8tekCUvlQpRqC5o93xaM2cKfyCgw2dBXQS0FQ+GhP/NSjNx8qeeOCUYTd3yMetYH9y6vo56kgKD3sScSCkj+G1I8tRY10pzFsvzrGA3U3pkd5weHO2JVohd4EBQCZbCUv8MqClizYQPBnqXN+8QB7KKIWf2//7ZsBFE8KIN78y7/E4gDDWk5yokTm0OoWnBTPi8akMpO6+7/4aGzsX+QvVm3p600DCehcMy9hewHxd4sFUFMIQ1Dbwo+FYaPox721tPlAqGe2fO+jhRStEhYWFhYWFhYWFhYWFhYWFha23A+NGAW4OZvSF3V4gwLMHf+UvKo7FWDy+CflVd2nAJPHPyuv6jYFuEP8M/KqblOAyeOfl1d1kwLcIP6p/aOC7u/vjjOaugA3iH9eXtUdCnCXBlin5FXdoQC3aIB1Ul7VLQpwxwaYhVd1jwLcrwHm4VXdowC3a4DZ/KOCwj8EFP4hoPCfkVd1hwLcrwGm4lXdoAD3in8+XtUdgFt3aoDZeFWZrHLo6g8DQEsr8OzxT82r+t1h1AJS/LGuMl9JLfDs8U/Mq3KvID3NqeZ/i/gn5lV5V5Ap0bLgf4v4B+NVCTAR/wo64c+jAgaLH+sw5TWxGmQBTQ/csjUAD0PBJTwpJiC1fizxKzSa6YFbszdAhs4Cr/JiMH4WX//8iJXUvejfhgtkzo/u8WNVkZdbRVAFgKOAxuVnyQJaIfp/QQkeD3QXnBS/fAc42QOcBISBiH/+AnodIAno299JQFgNAmIDoivI8BCwu7+sLP2IVJxxiIbKX3vpQRPQ1/oOI6Ct4NA5fklAB0WgGRCU+M0CAr2rIo1YplULg4CeR9C7Qs8GeFA9+EnafjgJiMdJIQkIQgODTH4g86pgxGcJtzBhHe6Fz6K2JbbwZn5XkWqAwyrZ44He8W8bgF1If5X4wW78gepgm5V3mle1+2xFxWdpeuYX3hnGedIjueQ0674BWnnikTwCsxIFwFb/5rsh9oBXiR8Pfswl0xzh9c4Bj6viATPQ8VmvI8j4JX4NjHQuEnACSO7bMUigPQGr1F7P6Q+dn+ZbPizP7tceZAl+P72k0U1/n2oq/kKOJvzRv1xwSZDwjBacDr5fzxBBVQY6FEscws/UTSAU/RGNNHdWbv8cJeLNt7eYg07LWecot2cwbPVskEAigUrT8+rLq1KIRr/hCx1GK+/PyVcNt6Xg12AQBO8P5ln5av1gLF6VxM+CNLr9nF5FGmEV8W76cKXoU4//IXb3h5gidFkm5lXJSXVxQUQfFH9YWFhYWFhYWFhYWFhYWFhYWNgSsK3Z4/cPP2Bbb41//uoP2NY74VnTw9oCtjUGPGt6WFvAtt7EYpoa1hawrSFgW9PD2gK29Z74p4e1Bazqvf7Tw9oCtvXe+KeHtQVs673xT88KC9jWm+OfnhUWsK03xz89KyxgW2+Of3pWWMC23hz/9KywQMUM1gGmI+lEA4eAQkAhoBsLKGBbuDWsLWBbb45/elhbwLbeG//0rLAb0MLmjn/26r8BLWzy+GW6nqpPHb4m+N+CFjZ5/J4NDDHpKixJWmenhU0ev2cDq2mfDWmifSvo4A9n//fHn+Tdfm8Dm/2FHilntlciShvAg9Wg4sWc4xdZH3NXf5K32hOG4gdPUWk9tvOLgmDRHXNXfwY1MUAJlD5moe/YBGcbUQgi99699/kNKAgVViIGJHcZq4BkAKEHUE2uULk+bQLyZImYaD2OPcBfQJcQIDUBQVuHhrruPoyArD2ADcjyGGBl4nogR23xnxiAOgvIgM8yQLOFeJ6f96+r23OkxheDxL+zQJINAnIbgMTzmwRk5qlx/CZRQIaVsu0RCs+LF5AAYLOs9K1Q9kl2+hGHXKaFk4iYnRKYVhLVtWuBF/YL0xH4UzxfLCGqLXwHgLLXIPCzBNrZofq1IyBFBIFvJRQ42ZuTagikv0asgrgXvCGqcQV+AeTo+AX33TyC6fBi/W8OgISUgkygoolDr1LQCK3VEWm04bc++N1sevt4wSJsNu+IZwvvr/VIrUIhJ6ay5LHScqE9bJg0LC6C+/GnsUPf922VMiZDohRm0hcfR8c4yZAoaJnoxMx1GiRqMbXxqmDzJEYXQI5Az/ilNoaKGYPIeFOLLCdXXFedYiZBq0TM2GuupfjDCxpmOATQiixi27zjh2VQ0c4vUqW+61NP2eqMrlq8k9rOG78hY+viW9ogh4WFhYWFhYWFhYWFhYVNxKIZzX/coCaVjy+LZjT/cYOac4xwR+kM5j9mUPPyqq5D6YzhP2YhJuZVXYECGsl/xKBm5lVdhNIZxn/EoKbmVTXJEYnA50ebtA869OlreENz8qpaZU1fdvgAAR3f7/ANam5eVQM9cni55gJ0kDMbp3VQ5n0i36Dmx22V0SOZ1yu90Sb+bJz6Qdk3Sl2DugEurIQeyb6y7Y028Wfj1A4qvKXuGdT0vCoU2SP597tRYZXknimhsoOc/Wu8leJXDuVr5J+jlZjm51UV2CN8bf7l6S68X+zNQtHhOKVjyrVVukbpBXglpvl5VdnE7ZVvjlCpTMH/jWSB7DHVL5dR62Qnyzw9rwqV3nh1Zb5PQPUv3zt1ss/AhW0EdH1lvl1AkDvZ+TLfD3YDuTfKlYnqtPJyAaH9sJQITr/lva3El/s3Piku+rOK+3vi4c/fGY5zOAbqekcreUKhjvABAgJWqTtu/Kn6+UnUIfp3huMcjhEXzNrZZ1J/yJOCZSJe1cnuCGbL5NQNo/GBp+qf3dVWnp6hLtFCHq+WqXhV2x7FZFXJ+rPLlUTyqAMLpfERu+q/z9BEpR7b+oNaoQVf4jvwqv6M3ZI8+DfbS7rEnoUCxR/tLCnY8mJoNRxKXOkAOx4Nt609NS4Mx/VxQPRvn5/fAtz6o51JCRv+Tvse/DVry+0n1cfDzP4BWrml6Haem1cFpFkq68nc8v7i+Sul3vh/p79p3WI0f/xkzzvGU/HPxV+NJudfK/HUvCqsef1Up7jqbh5WabtwO02lHnho/79MoitZ4GMWYeoBAIJ8JudVZTtMc9EC4uaftt2c78A9/DNpyasFLvo3HiChbY96NrDB35BoH+yiV94fgCIIyIJrzT9Z/2wDVwpc8hfy5jPb5TbcFufvjNtKSvz32AOyi4FdtsZWbhq5oD7DlfwPdzrUC5z3Z1awwHWvO+C2dgUFvSZFPtMezr/y55c+i1Efl6niHvz5BR2yvJcoQqTFSPAO/l5ReZ9JWGRVzs+kftb8+alVr9KKZAenIUgT0HoXAbE3AN5/tNJeRfyzCAjrtQLit9adm3ic0goUdU/in4obsvHaTnzTwDyFkduoR3/0XdU/vWcAobQ83UfmZ2k8L4uAcEWVMj0MUhcuNNkQAtJSH0gKkhUhEsk0XtXeWdyplV+lWUx1umLp1YlxYki5prTgp0HQ5t2wELSg4afIvTCBNHTCn987UxQkxfOG0oKFLgj8rM1DJwsAs/K2liFyvmnfr+v+OmjLO8OdSAx7vQGysAQFC29rlXlbGCPrZLKiKPiTHFot65tzaaWyWkk3iwZL+vXXyzFUqketPiEy1ZZl0rLuFYFxFIQZaz/TEsvyKTmXRSifSJMS6VwGIlZY8KqCVxUWFhYWFhYWFhYWFhYW9pa18Yxb33U18QKGeG5QhGmhW7mFZDS+whUrU7qAHs8dinCBfpx4K5uNoOeKPlpf7Sq1I15AjucORZAHLH2E8+KtZNKD1D8rUWtHvIAczw2KIA9YlhHOi7eSTyn99xv6tJZwATWeGxRBH0D1QdqNt4JSihB0rB3hAnI88xfBPIAKg7QfLiPv9/oRHVpLuYAazw2KII+5hkHaX0D5r2iypdUaWLyAGs/8RbAOoMog7chbsdY+3cDjCmiQIpj1LAzSnrwV5IfD319PC854Adp9/iJ469mbt4L9FCz5vPN0ZcoXUOOZvghNPaTLO20BFRaEnHgrKKSDrz62CQ1cPb/qz32nPFcRGnou8VXLHQBsqvFOvBUUgBRMFOxKk3B+2X/2IjT0vD7+/YFwQOYI52T1m+9atgwmAtrBNbB4ftl/9iKgKugCX7XcAfAG2gFIiJdeO7sU3uT5dX+/Ijx/ci1CRdD/xpPHo8JXPXSAf/+TOWIoAQn+v7fj4QTE+r+mE75FKAs6P55UOsBbeCtetYM1SQLf8geGEtCm9Tj/1xDWKx40AKt5/8t5K+AwglYBkec/9Hc2Hq8ibFuPOP/u8adPPFhtAsLFQB3kKTrFV0xKtZP4Y02HoNr5c/2djKd4CMQ+k4uoFhIOgw5s8VwjoGxiLTV3mgDDar9QkNRO4o+0IqrnzzUXGU/+EArgty1CLaL2+ZO2s8WTCrr1klLah6HxVnj+VMsf+cLS07FN4t9sDybOvx9stHiyuSdNvMjcbYg7f3o4TMjOvaCbAsr6l9973KXqbr5DtCj+O9YZoKWaxZKvHuxuP63zp3dDJZ5tsqJtant+AbscEcjzp0OQFA9ESGzNv3LAK6NTs4Nh3Umnnb0uR2uj1tbK1YPten/z/Ml6jBrPmsW1VUuQeSErK2m83hmtnH8fvxbPge2D5n5M2T83Z9pm1yS65JZXxQHt8rytxuIFGnw9JEDYxvmxav4MP6t+BOpvTaWIg8b5D4xOOp6ENsdsoOn+YjzQ6lPlTxUauLbo3jx/2qfoeCr1A5wAtiWfJrTOn25C0PE843/mGCT1oPmvUPQs+Bd5WzSwrXRAcZ5BuK84zc+SBYfypgEjaPTqAO0bmMWfDkiu0D68rfbLIqv4JgQPc8zHIwoOqH8d1T6/6t8SRB0QxfrnhSbwqiw8LGaBCavyJsS+RokFKZDxZMvLoDJA31yO96T2W1tQ46G//TP6H542KV6V1gQizwsMXXhLhmqfX/Uv8Lk4fy7+NX2AacQv+ZfuqMSqu+q/n3CDJ4m0RxQzX4asIOWDEt3/BJ+LE5xv+EWgJvr6nyCDQN117Ys/mgCvhHeWtjSnR2d/vwKc5m2911/lZ43m7y6g4/rCsnTFDcm8rcLjNhYnnteq7TH3+WClF9qHHuNOUs4hSdpTQKZB8Z3+Tp88XebvLqCTNzGW7OMoiC48r5sPQXD0z/Ch0JU/JfO2VEF04Xmt6MTP0hsYvv7bvWn2SU/y1/lQakY8lZ8FSydw9IdrLOb6Fx/EVpYepPqbuIjQGRkKgwrbpVaVz+Xg7xvL4uqPw4dd7A2A87+ObSUxqF48O7jyvEj/kWKRY6e/rLD5fyzbavmoHM4A3caqf1hYWFhYWFhYWFhYWFhYWFhYWFhYWNjivdC9DEbAC5tIPgYCnhcgc1T/zymyjqez8KGcAJmj+n9OkQ18TwMfyguQOar/5xTZiAQ1QPw8AJmj+n9OkY1IUJUP5QXIHNX/c4psG00MED8XQOao/p9TZONoYmWw9eYbjur/OUW20OZCQCGgc7Q5ApCWSfDtAcgc1f9zimwVUAOQhlxySw9A5qj+n1Nk6EjQNiCtACWb+Wtx+ePjTykydCRoE5CGZn7UfoDMYf0/psjQkaAtQFoeMeYEyBzWf8mM7NVDZvU3IEHreCKU51s+dLER/fN5ycuHzOxvQIIyAkKTpdDo8RP7o5Syq3DI9P46kK98TF4/x+wTP0eWc5GuYo8fyB/rKjXA7P4mAdX5ULkpdF5AlZUCoYGH8i+mxW5yzuf0PyegPB8qeYYvgQsKj3pl/0Uhm7zJHyVkTSGxSsNfPf/l/ttU1AISVOBDlfKw5yHkVX8pz/ub/MsN8IcskvzV81/uvyU9Cel+eD5UZUTMT5dU/Zf9l+V6/zoOBWUCFXmJK/3BFBlahl+ZD4USraTAQ6z4twuMVYNfOPt/84+Ox9fW6JuXOOcPzR+0Pwz64fhQCe1jl8sf1QFozQEymyuhLVZA0sMUf4j+hyK3OtihyISAWiHV4unpvx9NyFUggg+Vy9CNysv7xX05bnlSZav+/PfxgJJhvOafDei7s/xbnQcjoMZUojAPqG074VhgNv6mP47SF9ahCT5UZsQVORBfT3eP4ghUqk8O74xVAsUQ/pmAXnnfcotkuTchvgpc2/7OFri4843mtLNdYKG4wkYt8971cYQ2CGgp3e+y56fgiWxOY9W/kZYf7W3mn+W0Bxq4Wl5BEMarDMdCzPAOIas3w4fqCGYBGIE2cNClhxJoAlJSnqP+xd1rkRKbPogF3GPVNj0wLwgBhKLm5Ad9DSi4VAvKCMxnbelI2PgsCesKRRHFOZbAH2wXAbnRGQSfFEsrre4+GghDEMgpllT/Ot7nlILAYFmOE/jKNyXJHQBqF1NuYryCChtAaPFqsdT2rzP6oZI4iwrS6t8uIAA0NgIK1we5NTryORsLjW5K0OtgPgpmd6YXyBwjbEfn5iedzylqZXJViB+kgNj6l/E+0LpvMihKNboKCf9fz9eg5wTYVCuTpvsh7ywqnruH6/Yqzd/DYHFyVYof3DQaCq9A4kNBIbvpCoIWf6a/8ExcNHmy+ZFF6AaLoCC+tI8vQ31yVYwf7HxGyTyhoHE2aR7AsqEg4zGB2vpY9Q7Ap6mASgYB668PVtJZH9vFT4WvQb86zdW/kQ+1xShQlSQwX6BMuZ8K0Iqrxt9+lipHtvS73e0UZMz+BfqpR8w9ZOBDafI3YKfMXVLMGuXjLw9WvX2N8Uv1f44PpQX+gMOg/qpQq4D8TB2stCHIN26zguAXIxao3az3HPT6zJNS7XdX26UKuoIPxaPdrhzUBxmsVge1nUqaOXWdwgCExr3S5J6fXF1T/0MT9lxQkcst6IPj1H9YWFhYWFhYWFhYWFhYWFjYEvysJfhZd20A8QKau4mfFa3bTwwG5JAaknQB1V0m3sw9YA1V+aYGUK8hXsDoThNv3PvLULhC38q3NYB4DfECajwq8ca9v7gKbrDKP9MAkuCEC9jcaeKNe39xnZINVvkm5JB2jd9fuQv8ZVAQBSERby7pL9IYoQxXcvR/SXWo2vypMCN/SmwANqRNEp7mBfCXgESIR+WVOPcX/Z4hDVeW4ZavTRySzHjwp6CGVPA/XgC7pExkPK7hXzBAy1NcsXcdE6UVqweH7zwofJC1BSh/g4BWWOKhgTdjCc7wwCD2Ln8BubYAXpJoXwDbvHBKPArwhgh/NwGx+lcEt/FvDFfoIqCVrE1kM3a2+VNiC0iCQzZbZuECu89epXgU4E0z/ENQjSY742+5QQoNXBdQMaG0yp/SW4C+xjERSXr+XL46aAgkDXjTCv+QiLLRZIl/U0A7f/UGKfb2tPprlZ9NvUjyp0TkkCK4NI9E/fwZvTEIJA14Uw//8H1Eo8ly/jXB7f2pW1J6ixR61776m5WZtBbPnxKRQ0IDp4No4/yH2zCJQJJwE9Xwjx/YeAqOERCK4bQbeN8jm5WZtBbPnyo0WAfBIcm5/e+v/5h9LdLfxiuphN9IJXxosox/VXCpf3tOc/gsTeld++rHf41MDEn1N/0z+WCYFpD8k0zjrTRHSWZ6cGmRcoOuDfiHQrK8huCwaIIDPaepXaDdWMjQeXr6H7PiEQLS/DNZSyGmgTWNQDbgX4sXyfmXBXf0r7IUChdQGytXnZ38a7fJ6iU6CAhLD/9SKslTAsKF/hDvkNtP6U0CWsEmRaWyp+GYLJ8aFEXBHSLq5l/LT47Wc0ASPlqEhKTJ+vi3B6x0SiYAxiAKAlYBscghXXBAVhBltoDkX7gVvNoFCw05ac/ut03GIDkSRazKgFXByyiAMWSIGitHt2X8c0lgybfPeFzYsy428MLqBIv3370BsZvdKhno269NZZqM8d8KjqCM7QRU43/xgDEcq7M1m1T9c5QbCt8kCW5PnQKTV5rxPwgPh/cRwGDd0Vrthg0qwgmuLiC0AWPNCk2wYt3902aDg+As9BGZgr1ymf1RAf5BJEyimYC+44CFbOVLz+Xqc78Es1ghogtqbxp1OD+rIOj62dLmKP+C4EClcQant+28Z20TKYscvk48L44gJ/KzxvJvDUC1D4Fyzw91/8z9ERrStOhfIuK2iIIQaT2d/U/yswbwrwqovp16FFBv/wOsEwTgZEcH6svn6u9/kp+1S1Pscf62f3ktoj1RTCke7/VPR6zidmd6x4VwM0Vnf5mflfhj8T3/skiEpZXA+pbeUmo/Ofj7v6aURX+sRxB0lc+l8rxkf4mfNZx/Bb0r3/Ewg7/Kh/L3l/hZw/kXn/4NU6YpBCTzoZz9NX7WeP6FdReGQPV87xgtRGAf/5aASH+VD3WRP/3d7Wj+pZViksqH144/BvNv7+I9pBHF2Z+mBQ3mb2PLfrXT4/vP828svv5qPMzmkNgjXfxldMFo/qZp9AKBIz2Y/3Bd+BYKyn2A1hLQP+bZ+vc308Cj+A+rICxz+m+JKCDZNxOPQOMqCMsyp3+Km2PI0Di53/9Wf5UP5e0v8bNG9D9+fke+QbSCpjmN5T9cn4f61DyW/3KC4sSClsbyV/lQ3v5hYWFhYWFhYWFhYWFhYWFhYWFhy6fhzoK/Npd83HFnwV+7s350wJKvQv0DiltMxxHdAlhyVaiJ+PRhtzzvEV05vwGw5KtQPaC5CX7jjejS+eVc9SYBOfLXZif4jTeia+eXc9XL46czf21ygt94I7rOmNT4OAZmqoobEgOamuA33oiunx8qME/rvp44r+kJfuON6Jb61Pk7wiMSRF4Vkzxf5FsNTPAbb0S/gL+jAMZ0vhWXPB83IfgNOaJrUwiNv2N4aFP5Vq2AVL7VpT3SQPDrP6JfitQU+TtUdSY3cBE3pOKMcA1zlPM3Uom7jugXAh11/g50PpTMt6oHBJFvdSli1X9GppfXE+io41OYKbEkCFTRf0Wc0YrLKkgSnPuUVS+vK9DRBHBqT4l1QeAMD8u3giTB+U9Z9fI6Ah2fyw1lASEzoWlPiWkBefOtrkasXjBl1cvbk4hY+oK7xN9BrbtnkuwbBQESZyTzra5GrF4xZdXL6+SP3NQC7RtGpT7RhNeSfKtCQCrf6uIeSRD8ukxZxxLQPlnyHli1aoAxEDwXkm+1w9f8jm4q3+rqCiUIfqcFZ4x/QScmazG79QF4hsYWLMuHymfyZF4S2wkIkHExy3sEJGPg5TmxobyLgnijz4/MwsOaWZg4xYfaV+prQGnyrRJbZb7VcnWPvGhKZipvZkTvILiUK/PKVE882hYF1Ilv9RPQ//73P2Al1jpITsk1gvO+oz7Lux3RWy/BpiN6272duRoFJBS7NpUDjHXjWwn+WaAahMTeayuNbW4OJwqio/+zvNsRvZlYOhnQqbzPayPvO5oCagAPUsBYX76V5E8y8LQKqvGwtCmKPCdu+Yvl/emQ2xG9nXk+6TWoj1UZAaHcXpkKfRvfKh2xONa8q+ByHay34MTy0v4bCWPPHq2ua+KohuoVjreMt/Gq0gNAPgUnM/SugpNGLFVw1vJS/tURpc2cbmJ080PcW3lVvhVqFJznLfISAeEEKpZ9St3Pcd+GG9q08GaFiXjscfU/EPyISbEIfPKIP09PFNnHQwLPUE/puu5oMSuqn2pe5L9dd2n67wX3tvgLlS8PQTqvSuVJdeNb7Z7ZjsjJifw3z9hvi6dAIEdPAUl8qF78qYp+/gBDm5r5+y38VX+bgLKbqb48KZVX1Y4c+/80tmHCv/4ija+ABqK/fHs8nqPg+hy9HpUKCv+if7KKu/+7rR+s/N7cGPypjcdrzlQ5Kvzr/jsBbfbauLVHiJuLIxHw2HWL8Gf8kX53xT3FY7G28Bv5U4cXjJ7/g57+mSnBW/3V+Lc7wkvLP/PaKNWJFz6b3ED8qb9Pgl9Whw7Z/He72QP4y+XdfD3d9N/ikl4RtehKOPx7Jl5VWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhY2DIWsc3tKPK44MTOhvmUG4c/SkdDBSd2KltFoKfKbZV5r8GJnVJAdNuoIFkVQOsPrg3rLCAN6KmCZFUArTu4Nqz/HFoXEH+Uyp/15taGeQgIJgHBKKDqcTowI+y9tzCTgFajgFZSQBrvICwEFAIaeF2wugjXQlFUJ9FYFtMkGu1JvXpcWCf5qItwLRRFWUCrUUBrQ0AWYEZYx2VlbRFOXV9R8pb8+R/SThJFUI8L66gfZRFO3SOgE+BvRpQUZMSVQTsurJOA1EW4VdylpPAVZQG1j7PgMsJ66kdbhVPvC+rdRMJeWHEZYV2eqizYWm8BfWdZFYSwxW2FgC5+qjJRR30F9DMo8kLYUQtDQBc/Vdm4x4tFQFDip1FwSb4o/riwPk9VuGAVTruBPTklfKYu7AA3oZ8rn6pwwSqc9vaZlK00m7Eu9HPlU5XEdTcLCGIRhAh+ixXrh70EpD5Vmai16lOh6C4t5LzSFsYCULfHcmVS7L0Mp55pk/tSPL92XDyW93os911FUedS3v6f9vqEuNlpeqryFBDEs3n7f9rrE4bHcv2pyltAEAXh6f9pr0+gektCg7+Z/BuNnYDdMlynyUSMQG9d6HsCPvLLOkB2fMutyyI/xmG/E7APqouEYg70zoW+Au6yyMBI8EJPAXH+PKPR+SnM1f9Td7aG+D1swoXBHODyXb+HTfnMVp67XP572IyrRkP9HhYWFhYWFhYWFnaN/R/rsc5o6j2V2gAAAABJRU5ErkJggg==", DATA = {"cols":12,"at":{"stand":[0,"f",8,8],"breathe":[1,"f",8,9],"peer":[2,"f",9,8],"walk0":[3,"s",12,9],"walk1":[4,"s",12,9],"walk2":[5,"s",12,8],"walk3":[6,"s",12,8],"walk4":[7,"s",12,9],"walk5":[8,"s",12,9],"walk6":[9,"s",12,8],"walk7":[10,"s",12,8],"climb0":[11,"s",5,6],"climb1":[12,"s",5,6],"climb2":[13,"s",5,6],"climb3":[14,"s",5,6],"climb4":[15,"s",5,6],"hold":[16,"f",2,6],"holdb":[17,"f",2,7],"holdwave0":[18,"f",2,6],"holdwave1":[19,"f",2,6],"walk0u1":[20,"s",13,9],"walk1u1":[21,"s",13,9],"walk2u1":[22,"s",13,8],"walk3u1":[23,"s",13,8],"walk4u1":[24,"s",13,9],"walk5u1":[25,"s",13,9],"walk6u1":[26,"s",13,8],"walk7u1":[27,"s",13,8],"walk0u2":[28,"s",14,9],"walk1u2":[29,"s",14,9],"walk2u2":[30,"s",14,8],"walk3u2":[31,"s",14,8],"walk4u2":[32,"s",14,9],"walk5u2":[33,"s",14,9],"walk6u2":[34,"s",14,8],"walk7u2":[35,"s",14,8],"walk0d1":[36,"s",11,9],"walk1d1":[37,"s",11,9],"walk2d1":[38,"s",11,8],"walk3d1":[39,"s",11,8],"walk4d1":[40,"s",11,9],"walk5d1":[41,"s",11,9],"walk6d1":[42,"s",11,8],"walk7d1":[43,"s",11,8],"walk0d2":[44,"s",10,9],"walk1d2":[45,"s",10,9],"walk2d2":[46,"s",10,8],"walk3d2":[47,"s",10,8],"walk4d2":[48,"s",10,9],"walk5d2":[49,"s",10,9],"walk6d2":[50,"s",10,8],"walk7d2":[51,"s",10,8],"climb0l1":[52,"s",9,6],"climb1l1":[53,"s",9,6],"climb2l1":[54,"s",9,6],"climb3l1":[55,"s",9,6],"climb4l1":[56,"s",9,6],"climb0l2":[57,"s",13,6],"climb1l2":[58,"s",13,6],"climb2l2":[59,"s",13,6],"climb3l2":[60,"s",13,6],"climb4l2":[61,"s",13,6],"holdl1":[62,"f",5,6],"holdbl1":[63,"f",5,7],"holdwave0l1":[64,"f",5,6],"holdwave1l1":[65,"f",5,6],"holdl2":[66,"f",8,6],"holdbl2":[67,"f",8,7],"holdwave0l2":[68,"f",8,6],"holdwave1l2":[69,"f",8,6],"wave0":[70,"f",8,8],"wave1":[71,"f",8,8],"wave2":[72,"f",8,8],"climb0c1":[73,"s",11,9],"climb1c1":[74,"s",11,9],"climb2c1":[75,"s",11,9],"climb3c1":[76,"s",11,9],"climb4c1":[77,"s",11,9],"climb0c2":[78,"s",14,9],"climb1c2":[79,"s",14,9],"climb2c2":[80,"s",14,9],"climb3c2":[81,"s",14,9],"climb4c2":[82,"s",14,9],"holdc1":[83,"f",5,9],"holdbc1":[84,"f",5,10],"holdwave0c1":[85,"f",5,9],"holdwave1c1":[86,"f",5,9],"holdc2":[87,"f",9,8],"holdbc2":[88,"f",9,9],"holdwave0c2":[89,"f",9,8],"holdwave1c2":[90,"f",9,8],"swing":[91,"f",8,7],"sitf":[92,"f",8,9],"sitbf":[93,"f",8,10],"nod1f":[94,"f",8,11],"sleepf":[95,"f",7,13],"sleepbf":[96,"f",7,14],"yawn1f":[97,"f",8,9],"yawn2f":[98,"f",8,8],"sit":[99,"f",8,11],"sitb":[100,"f",8,12],"nod1":[101,"f",8,13],"sleep":[102,"f",7,15],"sleepb":[103,"f",7,16],"yawn1":[104,"f",8,11],"yawn2":[105,"f",8,10],"crouch":[106,"f",8,11],"air":[107,"f",8,7],"up0":[108,"f",8,36],"up1":[109,"f",8,34],"up2":[110,"f",8,27],"up3":[111,"f",8,21],"out0":[112,"f",-12,12],"out1":[113,"f",-6,12],"out2":[114,"f",2,12],"out3":[115,"f",10,12]},"eyes":{"f":{"open":[[11,10],[10,11],[11,11],[19,10],[20,11],[19,11]],"shut":[[10,11],[11,11],[19,11],[20,11]],"happy":[[10,10],[9,11],[11,11],[20,10],[19,11],[21,11]],"wide":[[10,9],[11,9],[10,10],[11,10],[10,11],[11,11],[19,9],[20,9],[19,10],[20,10],[19,11],[20,11]]},"s":{"open":[[16,9],[16,10],[15,10]],"shut":[[15,10],[16,10]],"happy":[[15,9],[14,10],[16,10]],"wide":[[15,8],[16,8],[15,9],[16,9],[15,10],[16,10]]}}}, N = 48, LINE = '#131916', FACE = '#F4EFE6';
const FOOT = [23.5, 44], UP = [23.5, 40], OUT = [12, 36];                     // what stands on the place: the feet, or an edge
const STILL = {idle:'stand', peep:'out2', look:'stand', wave:'wave1', sit:'sit', wait:'sit', yawn:'yawn2', sleep:'sleep', wake:'sit', surprised:'stand', pleased:'air', hold:'hold',};
const EYES = {sleep:'shut', yawn:'shut', pleased:'happy', surprised:'wide', wait:'wide'};
const times = (n, f) => Array.from({length:n}, (_, i) => f(i));
const pic = new Image(); pic.src = SHEET;

const CLIMB = [[0, 0], [0, 0], [1, 5], [2, 5], [3, 4], [4, 0]], DOWN = [[4, 0], [3, 0], [2, 4], [1, 5], [0, 5]];     // which picture, and how far it gets with it

class Koala {
  constructor({k = 4, place, route, screen, at, fps = 12, calm = matchMedia('(prefers-reduced-motion:reduce)').matches}) {
    Object.assign(this, {place, route, screen, fps, calm, face:1, mode:'idle', onStem:false, off:[0, 0], lean:[0, 0], tilt:'', queue:[], frame:'stand', eyes:'open', anchor:FOOT, up:false, running:true, typing:false});
    this.el = document.createElement('div'); this.el.setAttribute('aria-hidden', 'true');
    this.el.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;will-change:transform';
    this.el.innerHTML = `<canvas width="${N}" height="${N}" style="display:block;width:100%;height:100%;image-rendering:pixelated"></canvas><i style="position:absolute;left:20%;top:22%;width:60%;height:72%;pointer-events:auto;cursor:pointer"></i>`;
    this.g = this.el.firstChild.getContext('2d'); this.hit = this.el.lastChild;
    this.hit.onclick = () => this.poke();
    this.k = k; this.pos = {x:0, y:0, space:'world'};
    if (at) this.put(at);
    this.loop = this.resting();
    const on = (name, f) => document.addEventListener(name, (e) => f(e.detail || {}));
    on('mallee:typing', (d) => { this.typing = !!d.on; });
    on('mallee:pause', (d) => d.on ? this.stop() : this.start());
    document.addEventListener('visibilitychange', () => this.wind());
    if (!pic.complete) pic.addEventListener('load', () => this.draw(true));
    this.draw(true); this.wind();
  }
  get k() { return this._k; }
  set k(k) { this._k = k; this.el.style.width = this.el.style.height = N*k+'px'; if (this.pos) this.paint(); }

  // ---- orders
  go(name) {                                     // from where it is; an older order ends here
    this.drop();
    return this.order(() => this.travel(name), () => { const r = this.route(this.pos, name), end = r.at(-1); if (end) { this.pos = {...end.to}; this.face = end.face || this.face; this.onStem = end.do === 'climb'; } this.mode = 'idle'; this.still(this.onStem ? 'hold' : 'idle'); });
  }
  do(name, opts = {}) {
    if (!(name in STILL)) { console.warn('koala: no such thing as', name); return Promise.resolve(false); }
    if (opts.now) this.drop();
    if (opts.face) return this.order(() => this.turned(opts.face, this[name](opts)), () => { this.face = opts.face; this.calmly(name, opts); });
    return this.order(() => this[name](opts), () => this.calmly(name, opts));
  }
  look(x, y) { this.gaze = x === undefined ? undefined : [x, y]; if (this.calm || !this.running) this.draw(); }
  rest(name) { this.mode = name; if (name === 'hold') this.onStem = true; this.loop = this.resting(); if (this.calm) this.still(name); }
  put(name) { const p = this.place(name); this.pos = {x:p.x, y:p.y, space:p.space || 'world'}; this.lean = p.lean || [0, 0]; this.tilt = ''; this.face = p.face || this.face; this.paint(); }
  still(name) { this.loop = undefined; this.off = [0, 0]; this.anchor = FOOT; this.up = false; this.show(this.onStem && name === 'idle' ? 'hold' : STILL[name] || name, EYES[name]); this.paint(); }
  stop() { this.running = false; this.wind(); }
  start() { this.running = true; this.wind(); }
  poke() { return /sleep/.test(this.mode) ? this.do('wake', {now:true}) : this.busy ? undefined : this.do('surprised').then(() => this.do('pleased')); }
  calmly(name, o) { if (name === 'hold') this.onStem = true; if (/^(sit|wait|sleep)$/.test(name)) { this.onStem = false; this.lean = [0, 0]; if (o.fork !== undefined) this.tilt = o.fork ? 'f' : ''; } if (/^(sit|wait|sleep|hold)$/.test(name)) this.mode = name; if (name === 'wake') this.mode = 'sit'; if (!(name === 'peep' && o.edge)) this.still(name); }

  // ---- the clock: one tick a frame, none when paused, hidden, or with reduced motion
  order(make, calm) {
    if (this.calm) { calm(); return Promise.resolve(true); }
    return new Promise((done) => { this.queue.push({make, done}); this.wind(); });
  }
  drop() { this.glance = undefined; const old = [this.now, ...this.queue].filter(Boolean); this.now = undefined; this.queue = []; this.off = [0, 0]; this.anchor = FOOT; this.up = false; old.forEach((o) => o.done(false)); }
  get busy() { return !!(this.now || this.queue.length); }
  wind() {
    const go = this.running && !this.calm && !document.hidden && (this.busy || this.seen !== false);
    if (go && !this.timer) this.timer = setInterval(() => this.tick(), 1000/this.fps);
    if (!go && this.timer) { clearInterval(this.timer); this.timer = undefined; }
  }
  tick() {
    if (this.typing) return;                     // someone writes: not a hair moves
    if (!this.now && this.queue.length) { this.now = this.queue.shift(); this.now.run = this.now.make(); }
    if (this.now) {
      const mine = this.now; if (!mine.run.next().done) return;
      if (this.now === mine) { this.now = undefined; this.loop = this.resting(); mine.done(true); }
      if (this.queue.length) return;
    }
    (this.loop ||= this.resting()).next(); if (this.seen === false) this.wind();
  }

  // ---- drawing
  show(frame, eyes = 'open') { this.frame = frame; this.eyes = eyes; this.draw(); }
  draw(force) {
    let dx = 0, dy = 0;
    if (this.gaze && this.eyes === 'open' && this.box) {
      const [l, t] = this.box, x = this.gaze[0]-l-23.5*this.k, y = this.gaze[1]-t-22*this.k, far = 10*this.k;
      dx = Math.abs(x) > far ? Math.sign(x)*(this.face < 0 ? -1 : 1) : 0; dy = Math.abs(y) > far*1.5 ? Math.sign(y) : 0;
    } else if (this.glance && this.eyes === 'open') [dx, dy] = this.glance;
    const name = DATA.at[this.frame+this.tilt] ? this.frame+this.tilt : this.frame, key = [name, this.eyes, dx, dy, this.face, this.up].join(); if (key === this.key && !force) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N);
    const at = DATA.at[name]; if (!at) return;
    g.setTransform(this.face < 0 ? -1 : 1, 0, 0, this.up ? -1 : 1, this.face < 0 ? N-1 : 0, this.up ? N : 0);
    g.drawImage(pic, at[0]%DATA.cols*N, Math.floor(at[0]/DATA.cols)*N, N, N, 0, 0, N, N);
    if (at[1]) {
      if (at[1] === 's') dx = Math.min(dx, 0);
      g.fillStyle = LINE;
      const top = this.frame.startsWith('up') ? 40 : N, left = this.frame.startsWith('out') ? 12 : 0;      // eyes stay behind the edge too
      for (const [x, y] of DATA.eyes[at[1]][this.eyes]) if (y+at[3]+dy < top && x+at[2]+dx >= left) g.fillRect(x+at[2]+dx, y+at[3]+dy, 1, 1);
    }
  }
  paint() {
    if (!this.screen) return;
    const k = this._k, [l, t] = this.screen(this.pos.x, this.pos.y, this.pos.space), [ax, ay] = this.anchor;
    const x = Math.round(l+(this.off[0]+this.lean[0]-Math.floor(this.face < 0 ? N-1-ax+(ax%1 ? .5 : 0) : ax))*k), y = Math.round(t+(this.off[1]+this.lean[1]-(this.up ? N-ay : ay))*k);
    this.box = [x, y]; this.el.style.transform = `translate3d(${x}px,${y}px,0)`;
    const seen = x > -N*k && y > -N*k && x < innerWidth && y < innerHeight;
    if (seen !== this.seen) { this.seen = seen; this.wind(); }
  }
  step(frame, eyes, off = [0, 0]) { this.off = off; this.show(frame, eyes); this.paint(); }

  // ---- getting about
  *turned(face, then) { if (face !== this.face) { if (!this.onStem) { this.step('stand', 'shut'); yield; } this.face = face; } yield* then; }
  *rise() {                                      // up from sitting or sleep, before it goes anywhere
    if (this.mode === 'sleep') yield* this.wake({});
    else if (/sit|wait/.test(this.mode) && !this.onStem) { this.step('crouch'); yield; yield; }
    this.mode = 'idle';
  }
  *travel(name) {
    yield* this.rise();
    for (const leg of this.route(this.pos, name)) yield* this.follow(leg);
    const p = this.place(name); if (p && p.face && p.face !== this.face) yield* this.turned(p.face, []);
  }
  into(space) {                                  // the same spot, counted in the space it goes to
    if (space === undefined || space === this.pos.space) return;
    const [l, t] = this.screen(this.pos.x, this.pos.y, this.pos.space), [a, b] = this.screen(0, 0, space);
    this.pos = {x:Math.round((l-a)/this._k), y:Math.round((t-b)/this._k), space};
  }
  // Along a line of any slope: path is a list of [x, y], from where it is to where it goes; w is how thick the line is.
  // Upright where the line is flat, climbing where it is steep, always on the line's upper side.
  // hold: it climbs, with arms and legs on the line, from 25 degrees on. stride 2: in a hurry, no pause between its pulls
  along(path, opts = {}) { this.drop(); return this.order(() => this.follow({path, ...opts}), () => { const n = path.length-1, [x, y] = path[n], g = this.gait(path, this.lengths(path), 1e9, false, opts.hold); this.pos = {x, y, space:opts.space || this.pos.space}; this.onStem = g.steep; this.tilt = g.tilt; this.face = g.face || this.face; this.lean = this.hang(opts.w || 0); this.mode = 'idle'; this.still('idle'); }); }
  lengths(path) { let sum = 0; return path.map((p, i) => i ? sum += Math.hypot(p[0]-path[i-1][0], p[1]-path[i-1][1]) : 0); }
  at(path, len, s) { let i = 1; while (i < len.length-1 && len[i] < s) i++; const u = Math.max(0, Math.min(1, (s-len[i-1])/(len[i]-len[i-1] || 1))), a = path[i-1], b = path[i]; return [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u]; }
  gait(path, len, s, was, hold) {                      // how steep the line is around here, and which side is up
    const all = len.at(-1), a = this.at(path, len, Math.max(0, Math.min(s, all)-7)), b = this.at(path, len, Math.min(all, s+7)), dx = b[0]-a[0], dy = b[1]-a[1];
    const deg = Math.atan2(Math.abs(dy), Math.abs(dx))*57.3, steep = deg > (hold ? was ? 19 : 25 : was ? 44 : 54);
    const t = Math.abs(steep ? dx/(dy || 1) : dy/(dx || 1)), n = t < .17 ? 0 : t < .55 ? 1 : 2;
    return {steep, tilt:steep && hold && deg < 47 ? deg > 33 ? 'c1' : 'c2' : !n ? '' : steep ? 'l'+n : (dy < 0 ? 'u' : 'd')+n, up:dy < 0, face:Math.abs(dx) < .5 ? 0 : steep ? Math.sign(dx)*(dy < 0 ? 1 : -1) : Math.sign(dx)};
  }
  hang(w) {
    if (this.onStem && this.tilt[0] === 'c') { const a = (this.tilt === 'c1' ? 40 : 28)/57.3; return [-Math.round(1+w/2*Math.sin(a))*this.face, Math.round(10-w/2*Math.cos(a))]; }   // it lies along the line
    return this.onStem ? [-Math.round(8+w/2)*this.face, 14] : [0, -Math.round(w/2)];
  }
  *follow({path, w = 0, space, hold = false, stride = 1}) {
    this.into(space); yield* this.rise(); if (this.tilt === 'f') this.tilt = '';
    if (Math.hypot(path[0][0]-this.pos.x, path[0][1]-this.pos.y) > 8) console.warn('koala: this path does not start where I am', path[0], this.pos);
    const len = this.lengths(path), all = len.at(-1); let s = 0, i = 0;
    const settle = () => { const want = this.hang(w); this.lean = this.lean.map((v, j) => v+Math.max(-3, Math.min(3, want[j]-v))); return this.lean.every((v, j) => v === want[j]); };
    while (s < all) {
      const g = this.gait(path, len, s, this.onStem, hold);
      if (g.steep !== this.onStem) i = 0;
      this.onStem = g.steep; this.tilt = g.tilt;
      if (g.face && g.face !== this.face) { this.step(g.steep ? 'climb0' : 'stand', g.steep ? 'open' : 'shut'); yield; this.face = g.face; }
      const way = (g.up ? CLIMB : DOWN).slice(stride > 1 ? 1 : 0, stride > 1 && g.up ? 5 : 6), [pic, far] = g.steep ? way[i%way.length] : [i%8, 2]; s = Math.min(all, s+far); const [x, y] = this.at(path, len, s); this.pos.x = Math.round(x); this.pos.y = Math.round(y); settle();
      this.step((g.steep ? 'climb' : 'walk')+pic); i++; yield;
    }
    while (!settle()) { this.step(this.onStem ? 'climb0' : 'walk2'); yield; }
  }
  // ---- what it can do. A yield is one frame
  *keep(n, frame, eyes, off) { this.step(frame, eyes, off); for (let i = 0; i < n; i++) yield; }
  get base() { return this.onStem ? 'hold' : /sit|wait/.test(this.mode) ? 'sit' : 'stand'; }
  *idle() { this.mode = 'idle'; yield; }
  *look() { const b = this.base; for (const g of [[-1, 0], [1, 0], [0, 0]]) { this.glance = g; yield* this.keep(7, b); } this.glance = undefined; }
  *wave({times:n = 3} = {}) {
    if (this.onStem) { for (let i = 0; i < n*2; i++) yield* this.keep(2, 'holdwave'+i%2, i > 1 ? 'happy' : 'open'); return; }
    yield* this.rise();
    for (let i = 0; i < n; i++) for (const f of [0, 1, 2, 1]) yield* this.keep(f === 1 ? 1 : 2, 'wave'+f, i ? 'happy' : 'open');
  }
  *hold() { this.onStem = true; this.mode = 'hold'; yield; }
  *sit({fork = false} = {}) {                     // fork: in a fork, its feet round the stem and an arm on the twig
    if (/sit|wait/.test(this.mode)) { this.mode = 'sit'; return; }
    if (this.onStem) {                           // it looks round to you, swings over, lands softly
      yield* this.keep(2, 'hold'); this.onStem = false;
      while (this.lean.some(Math.round)) { this.lean = this.lean.map((v) => v-Math.sign(v)*Math.min(4, Math.abs(v))); this.step('swing'); yield; }
    } else if (this.mode !== 'sleep') yield* this.keep(2, 'crouch');
    this.tilt = fork ? 'f' : ''; this.mode = 'sit'; yield* this.keep(1, 'nod1'); yield* this.keep(2, 'sitb'); yield* this.keep(1, 'sit');
  }
  *wait(o) { yield* this.sit(o); this.mode = 'wait'; }      // sits with its eyes wide open, on you
  *yawn() { if (this.mode !== 'sit') yield* this.sit(); yield* this.keep(3, 'yawn1'); yield* this.keep(10, 'yawn2', 'shut'); yield* this.keep(2, 'yawn1', 'shut'); yield* this.keep(3, 'sit'); }
  *sleep() {
    if (this.mode === 'sleep') return; yield* this.sit();
    yield* this.keep(6, 'sit', 'shut'); yield* this.keep(5, 'nod1', 'shut'); yield* this.keep(2, 'sit'); yield* this.keep(5, 'nod1', 'shut'); this.mode = 'sleep'; yield* this.keep(4, 'sleep', 'shut');
  }
  *wake() { if (this.mode !== 'sleep') return; yield* this.keep(4, 'nod1', 'shut'); yield* this.keep(3, 'sit', 'shut'); yield* this.keep(5, 'sit', 'wide'); this.mode = 'sit'; yield* this.keep(2, 'sit', 'shut'); yield* this.keep(3, 'sit'); }
  *surprised() {
    const b = this.base; if (b !== 'stand') { yield* this.keep(1, b, 'wide', [0, -2]); yield* this.keep(8, b, 'wide'); return; }
    yield* this.keep(1, 'air', 'wide', [0, -3]); yield* this.keep(1, 'air', 'wide', [0, -4]); yield* this.keep(1, 'air', 'wide', [0, -2]); yield* this.keep(8, 'stand', 'wide');
  }
  *pleased({times:n = 2} = {}) {
    if (this.onStem) { for (let i = 0; i < n*2; i++) { yield* this.keep(2, 'holdb', 'happy'); yield* this.keep(2, 'hold', 'happy'); } return; }
    if (/sit|wait/.test(this.mode)) { this.mode = 'sit'; for (let i = 0; i <= n; i++) { yield* this.keep(1, 'sitb', 'happy'); for (const h of [2, 3, 2]) yield* this.keep(1, 'sit', 'happy', [0, -h]); yield* this.keep(1, 'sitb', 'happy'); } yield* this.keep(8, 'sit', 'happy'); return; }
    yield* this.rise();
    for (let i = 0; i < n; i++) { yield* this.keep(2, 'crouch', 'happy'); for (const h of [3, 5, 6, 5, 3]) yield* this.keep(1, 'air', 'happy', [0, -h]); }
    yield* this.keep(2, 'crouch', 'happy'); yield* this.keep(8, 'stand', 'happy');
  }
  // Behind something the world draws over it: it leans out sideways. With an edge it comes out from there by itself, and is gone again
  *peep({edge, hold:n = 12, out = 19, stay = false} = {}) {
    if (!edge) {
      const f = this.face, way = [.3, .6, .85, 1].map((u) => [Math.round(out*u)*f, 0]);
      for (const o of way) yield* this.keep(2, 'peer', 'open', o);
      yield* this.keep(n >> 1, 'peer', 'open', way[3]); yield* this.keep(2, 'peer', 'shut', way[3]); yield* this.keep(n >> 1, 'peer', 'open', way[3]);
      if (stay) { this.pos.x += way[3][0]; this.off = [0, 0]; return; }
      for (const o of way.slice(0, 3).reverse()) yield* this.keep(1, 'peer', 'open', o);
      return;
    }
    const side = edge === 'left' || edge === 'right', f = side ? 'out' : 'up';
    this.anchor = side ? OUT : UP; this.up = edge === 'bottom'; if (side) this.face = edge === 'left' ? -1 : 1;
    yield* this.keep(3, f+0); yield* this.keep(2, f+1); this.glance = [1, 0]; yield* this.keep(6, f+2); this.glance = [-1, 0]; yield* this.keep(5, f+2); this.glance = undefined;
    yield* this.keep(n, f+3); yield* this.keep(2, f+3, 'shut'); yield* this.keep(4, f+3);
    if (stay) { this.mode = 'peeping'; return; }
    yield* this.keep(2, f+2); yield* this.keep(1, f+1); yield* this.keep(1, f+0);
    this.show('none'); this.mode = 'away'; this.anchor = FOOT; this.up = false;
  }

  // ---- at rest: it breathes slowly, blinks now and then, and nothing else
  *resting() {
    const pairs = {stand:['stand', 'breathe', 14], hold:['hold', 'holdb', 14], sit:['sit', 'sitb', 16], sleep:['sleep', 'sleepb', 18]};
    if (this.mode === 'peeping') { while (true) { this.show(this.frame); yield; } }
    if (this.mode === 'away') { while (true) { this.show('none'); yield; } }
    let blink = 20+Math.random()*30 | 0;
    for (let i = 0; ; i++) {
      const asleep = this.mode === 'sleep', b = asleep ? 'sleep' : this.base, [a, c, n] = pairs[b] || [b, b, 1];
      if (--blink < -1) blink = 25+Math.random()*40 | 0;
      this.step(i%(2*n) < n ? a : c, asleep || blink < 0 ? 'shut' : this.mode === 'wait' ? 'wide' : 'open'); yield;
    }
  }
}
Koala.STILL = STILL;
window.Koala = Koala;
})();
