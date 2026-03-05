//For reference, I am using the official docs.
//Headers section: https://datatracker.ietf.org/doc/html/rfc1035#section-4.1.1

export enum QueryResponse {
  QUERY = 0,
  RESPONSE = 1,
}

export enum OpCode {
  STANDARD_QUERY = 0,
  INVERSE_QUERY = 1,
  STATUS = 2,
  //3-15
}

export enum ResponseCode {
  NO_ERROR = 0,
  FORMAT_ERROR = 1,
  SERVER_FAILURE = 2,
  NAME_ERROR = 3,
  NOT_IMPLEMENTED = 4,
  REFUSED = 5,
  //6-15
}

export interface TDNSHeader {
  id: number;
  qr: QueryResponse;
  opcode: OpCode;
  aa: number;
  tc: number;
  rd: number;
  ra: number;
  z: number;
  rcode: ResponseCode;
  qdcount: number;
  ancount: number;
  nscount: number;
  arcount: number;
}

class DNSHeader {
  static encode(values: TDNSHeader) {
    const header = Buffer.alloc(12);

    const flags =
      (values.qr << 15) |
      (values.opcode << 11) |
      (values.aa << 10) |
      (values.tc << 9) |
      (values.rd << 8) |
      (values.ra << 7) |
      (values.z << 4) |
      values.rcode;

    header.writeInt16BE(values.id, 0);
    header.writeInt16BE(flags, 2);
    header.writeInt16BE(values.qdcount, 4);
    header.writeInt16BE(values.ancount, 6);
    header.writeInt16BE(values.nscount, 8);
    header.writeInt16BE(values.arcount, 10);

    return header;
  }

  static decode(buffer: Buffer): TDNSHeader {
    const id = buffer.readInt16BE();
    const flags = buffer.readInt16BE(2);
    const qdcount = buffer.readInt16BE(4);
    const ancount = buffer.readInt16BE(6);
    const nscount = buffer.readInt16BE(8);
    const arcount = buffer.readInt16BE(10);

    const qr = (flags >> 15) & 0b1;
    const opcode = (flags >> 11) & 0b1111;
    const aa = (flags >> 10) & 0b1;
    const tc = (flags >> 9) & 0b1;
    const rd = (flags >> 8) & 0b1;
    const ra = (flags >> 7) & 0b1;
    const z = (flags >> 4) & 0b111;
    const rcode = flags & 0b1111;

    return { id, qr, opcode, aa, tc, rd, ra, z, rcode, qdcount, ancount, nscount, arcount };
  }
}

export default DNSHeader;
