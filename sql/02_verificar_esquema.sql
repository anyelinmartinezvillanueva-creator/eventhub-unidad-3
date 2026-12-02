SELECT table_name, column_name, data_type, data_length, data_precision, data_scale, nullable, identity_column FROM user_tab_columns WHERE table_name IN ('CATEGORIA','SEDE','TIPO_BOLETO','USUARIO','EVENTO','OFERTA_BOLETO') ORDER BY table_name, column_id;
SELECT table_name, column_name, generation_type FROM user_tab_identity_cols ORDER BY table_name;
